import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { normalizeServicesList } from '@/lib/businessConfig';

const SAFE_TOKEN_COLUMNS =
  'id, queue_id, business_id, token_number, customer_name, service_type, status, created_at';

// Flip to true when enabling paid credit limits
const CREDITS_ENFORCEMENT_ENABLED = false;

// Simple per-instance sliding-window rate limiter for public token joins
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const ipRequestLog = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const timestamps = (ipRequestLog.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequestLog.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipRequestLog.set(ip, timestamps);
  return false;
}

/**
 * Race-condition-safe token creation endpoint.
 * Retries automatically if concurrent requests collide on (queue_id, token_number).
 */
export async function POST(request) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Server database client is not configured.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const slug = (body?.slug || '').trim().toLowerCase();
    const customerName = (body?.customerName || '').trim();
    const rawPhone = (body?.phone || '').trim();
    const requestedService = (body?.serviceType || '').trim();
    const isWalkin = Boolean(body?.isWalkin);

    if (!slug) {
      return NextResponse.json({ error: 'Missing business slug.' }, { status: 400 });
    }
    if (!customerName || customerName.length > 80) {
      return NextResponse.json(
        { error: 'Please enter a valid name (1-80 characters).' },
        { status: 400 }
      );
    }

    // Walk-in tokens bypass phone & paused-queue rules, so only the authenticated business owner may create them
    let authenticatedOwnerId = null;
    if (isWalkin) {
      const authHeader = request.headers.get('authorization') || '';
      const accessToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!accessToken) {
        return NextResponse.json({ error: 'Owner authentication required for walk-ins.' }, { status: 401 });
      }
      const { data: authData, error: authErr } = await supabaseAdmin.auth.getUser(accessToken);
      if (authErr || !authData?.user?.id) {
        return NextResponse.json({ error: 'Invalid or expired owner session.' }, { status: 401 });
      }
      authenticatedOwnerId = authData.user.id;
    } else {
      const forwarded = request.headers.get('x-forwarded-for') || '';
      const clientIp = forwarded.split(',')[0].trim() || 'unknown';
      if (isRateLimited(clientIp)) {
        return NextResponse.json(
          { error: 'Too many requests. Please wait a minute before trying again.' },
          { status: 429 }
        );
      }
    }

    const cleanDigits = rawPhone.replace(/\D/g, '');
    if (!isWalkin && cleanDigits.length < 10) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit WhatsApp number.' },
        { status: 400 }
      );
    }

    const storedPhone = isWalkin
      ? cleanDigits.length >= 10
        ? cleanDigits.slice(-10)
        : 'Walk-in (No Phone)'
      : cleanDigits.slice(-10);

    // 1. Lookup business
    const { data: business, error: bizErr } = await supabaseAdmin
      .from('businesses')
      .select('id, owner_id, name, slug, services, is_active')
      .eq('slug', slug)
      .maybeSingle();

    if (bizErr || !business) {
      return NextResponse.json({ error: 'Business not found.' }, { status: 404 });
    }

    if (isWalkin && business.owner_id !== authenticatedOwnerId) {
      return NextResponse.json(
        { error: 'You are not authorized to add walk-ins for this business.' },
        { status: 403 }
      );
    }

    if (business.is_active === false) {
      return NextResponse.json(
        { error: 'This business queue is currently inactive.' },
        { status: 403 }
      );
    }

    const allowedServices = normalizeServicesList(business.services);
    const serviceType = allowedServices.includes(requestedService)
      ? requestedService
      : allowedServices[0];

    // 2. Lookup or create today's queue
    const today = new Date().toISOString().split('T')[0];
    let { data: queue } = await supabaseAdmin
      .from('queues')
      .select('id, is_open, current_token')
      .eq('business_id', business.id)
      .eq('date', today)
      .maybeSingle();

    if (!queue) {
      const { data: createdQueue, error: createQErr } = await supabaseAdmin
        .from('queues')
        .insert({ business_id: business.id, date: today, current_token: 0, is_open: true })
        .select('id, is_open, current_token')
        .single();

      if (createQErr) {
        const { data: retryQ } = await supabaseAdmin
          .from('queues')
          .select('id, is_open, current_token')
          .eq('business_id', business.id)
          .eq('date', today)
          .maybeSingle();
        queue = retryQ;
      } else {
        queue = createdQueue;
      }
    }

    if (!queue) {
      return NextResponse.json({ error: 'Could not initialize today queue.' }, { status: 500 });
    }

    if (!isWalkin && queue.is_open === false) {
      return NextResponse.json(
        { error: 'Queue is currently paused by the counter staff. Please check back shortly.' },
        { status: 409 }
      );
    }

    // Prevent the same phone number from holding multiple active waiting tokens in today's queue
    if (!isWalkin) {
      const { data: existingActive } = await supabaseAdmin
        .from('tokens')
        .select('id, token_number')
        .eq('queue_id', queue.id)
        .eq('phone', storedPhone)
        .in('status', ['waiting', 'serving'])
        .limit(1)
        .maybeSingle();

      if (existingActive) {
        return NextResponse.json(
          {
            error: `You already have active Token #${existingActive.token_number} in this queue.`,
            existingTokenId: existingActive.id,
          },
          { status: 409 }
        );
      }
    }

    // 3. Atomically consume 1 credit when credit enforcement is enabled
    let creditConsumed = false;
    let remainingCredits = null;
    if (CREDITS_ENFORCEMENT_ENABLED) {
      const { data: newCreditBalance, error: creditErr } = await supabaseAdmin.rpc(
        'consume_business_credit',
        { p_business_id: business.id, p_grace_limit: 10 }
      );

      if (creditErr) {
        const isMissingRpc = creditErr.code === 'PGRST202' || creditErr.code === '42883';
        if (!isMissingRpc) {
          throw creditErr;
        }
      } else if (newCreditBalance === null || newCreditBalance === undefined) {
        return NextResponse.json(
          {
            error: 'This queue has reached its token limit. Please check with the counter staff.',
            code: 'OUT_OF_CREDITS',
          },
          { status: 402 }
        );
      } else {
        creditConsumed = true;
        remainingCredits = newCreditBalance;
      }
    }

    // 4. Insert token with collision retry on unique(queue_id, token_number)
    const maxAttempts = 5;
    try {
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const { data: lastTokens } = await supabaseAdmin
          .from('tokens')
          .select('token_number')
          .eq('queue_id', queue.id)
          .order('token_number', { ascending: false })
          .limit(1);

        const nextTokenNumber =
          lastTokens && lastTokens.length > 0 ? lastTokens[0].token_number + 1 : 1;

        const { data: insertedToken, error: insertErr } = await supabaseAdmin
          .from('tokens')
          .insert({
            queue_id: queue.id,
            business_id: business.id,
            token_number: nextTokenNumber,
            customer_name: customerName,
            phone: storedPhone,
            service_type: serviceType,
            status: 'waiting',
          })
          .select(SAFE_TOKEN_COLUMNS)
          .single();

        if (!insertErr && insertedToken) {
          if (creditConsumed) {
            await supabaseAdmin
              .from('credit_transactions')
              .insert({
                business_id: business.id,
                amount: -1,
                type: 'token_used',
                note: `Token #${insertedToken.token_number}`,
              })
              .then(() => { })
              .catch(() => { });
          }
          return NextResponse.json(
            { token: insertedToken, remainingCredits },
            { status: 201 }
          );
        }

        // 23505 = unique_violation on (queue_id, token_number) -> retry with new max
        if (insertErr?.code !== '23505') {
          throw insertErr;
        }
      }

      if (creditConsumed) {
        await supabaseAdmin.rpc('refund_business_credit', { p_business_id: business.id });
      }
      return NextResponse.json(
        { error: 'High traffic at the moment. Please tap again to get your token.' },
        { status: 409 }
      );
    } catch (insertLoopErr) {
      if (creditConsumed) {
        await supabaseAdmin
          .rpc('refund_business_credit', { p_business_id: business.id })
          .catch(() => { });
      }
      throw insertLoopErr;
    }
  } catch (err) {
    console.error('POST /api/tokens error:', err);
    return NextResponse.json(
      { error: 'Could not generate token. Please try again.' },
      { status: 500 }
    );
  }
}
