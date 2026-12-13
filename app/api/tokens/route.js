import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { normalizeServicesList } from '@/lib/businessConfig';
import { getBusinessDate } from '@/lib/businessDate';
import { checkSharedRateLimit } from '@/lib/rateLimit';
import { verifyTurnstileToken } from '@/lib/turnstile';

const SAFE_TOKEN_COLUMNS =
  'id, queue_id, business_id, branch_id, business_date, token_number, customer_name, service_type, status, created_at';

// Flip to true when enabling paid credit limits
const CREDITS_ENFORCEMENT_ENABLED = false;

// Bounded per-instance sliding-window rate limiter for public token joins.
// NOTE: for multi-instance/serverless deployments use a shared store (e.g. Upstash Redis).
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;
const RATE_LIMIT_MAX_KEYS = 5_000;
const ipRequestLog = new Map();

/**
 * Resolve the client IP from headers set by the trusted edge/proxy.
 * `x-real-ip` is set by Vercel; otherwise use the *last* x-forwarded-for entry
 * (appended by the closest proxy) instead of the client-spoofable first entry.
 */
function getClientIp(request) {
  const realIp = (request.headers.get('x-real-ip') || '').trim();
  if (realIp) return realIp;

  const forwarded = request.headers.get('x-forwarded-for') || '';
  const parts = forwarded
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts[parts.length - 1] : 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const timestamps = (ipRequestLog.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequestLog.set(ip, timestamps);
    return true;
  }

  timestamps.push(now);
  ipRequestLog.set(ip, timestamps);
  pruneRateLimitLog(now);
  return false;
}

const MAX_BODY_BYTES = 8 * 1024;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Strip control characters and collapse whitespace in a display name. */
function sanitizeDisplayName(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Normalise a phone to a 10-digit string (accepts +91 / leading 0), or null. */
function normalizePhone(raw) {
  if (raw === undefined || raw === null || raw === '') return { phone: null };
  if (typeof raw !== 'string') {
    return { error: 'Please enter a valid 10-digit WhatsApp number or leave it blank.' };
  }

  const digits = raw.replace(/\D/g, '');
  if (!digits) return { phone: null };

  let normalized = digits;
  if (normalized.length === 12 && normalized.startsWith('91')) {
    normalized = normalized.slice(2);
  } else if (normalized.length === 11 && normalized.startsWith('0')) {
    normalized = normalized.slice(1);
  }

  if (normalized.length !== 10) {
    return { error: 'Please enter a valid 10-digit WhatsApp number or leave it blank.' };
  }
  return { phone: normalized };
}

/** Keep the in-memory map bounded so spoofed keys cannot exhaust memory. */
function pruneRateLimitLog(now) {
  if (ipRequestLog.size < RATE_LIMIT_MAX_KEYS) return;

  for (const [key, stamps] of ipRequestLog) {
    const last = stamps[stamps.length - 1] || 0;
    if (now - last > RATE_LIMIT_WINDOW_MS) ipRequestLog.delete(key);
  }

  while (ipRequestLog.size >= RATE_LIMIT_MAX_KEYS) {
    const oldestKey = ipRequestLog.keys().next().value;
    if (oldestKey === undefined) break;
    ipRequestLog.delete(oldestKey);
  }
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

    // Reject oversized payloads before parsing.
    const contentLength = Number(request.headers.get('content-length') || 0);
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Request body is too large.' }, { status: 413 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    if (typeof body.isWalkin !== 'undefined' && typeof body.isWalkin !== 'boolean') {
      return NextResponse.json({ error: 'Invalid walk-in flag.' }, { status: 400 });
    }
    const isWalkin = body.isWalkin === true;

    if (typeof body.slug !== 'string') {
      return NextResponse.json({ error: 'Missing business slug.' }, { status: 400 });
    }
    const slug = body.slug.trim().toLowerCase();
    if (!slug) {
      return NextResponse.json({ error: 'Missing business slug.' }, { status: 400 });
    }
    if (!SLUG_RE.test(slug)) {
      return NextResponse.json({ error: 'Invalid business slug.' }, { status: 400 });
    }

    if (
      typeof body.customerName !== 'undefined' &&
      body.customerName !== null &&
      typeof body.customerName !== 'string'
    ) {
      return NextResponse.json({ error: 'Invalid customer name.' }, { status: 400 });
    }
    const customerName = sanitizeDisplayName(body.customerName);
    if (customerName.length > 80) {
      return NextResponse.json(
        { error: 'Name must be 80 characters or fewer.' },
        { status: 400 }
      );
    }

    if (
      typeof body.serviceType !== 'undefined' &&
      body.serviceType !== null &&
      typeof body.serviceType !== 'string'
    ) {
      return NextResponse.json({ error: 'Invalid service type.' }, { status: 400 });
    }
    const requestedService =
      typeof body.serviceType === 'string' ? body.serviceType.trim().slice(0, 120) : '';

    if (
      typeof body.branchId !== 'undefined' &&
      body.branchId !== null &&
      body.branchId !== '' &&
      (typeof body.branchId !== 'string' || !UUID_RE.test(body.branchId.trim()))
    ) {
      return NextResponse.json({ error: 'Invalid branch selected.' }, { status: 400 });
    }
    const branchId =
      typeof body.branchId === 'string' && body.branchId.trim() ? body.branchId.trim() : null;

    const phoneResult = normalizePhone(body.phone);
    if (phoneResult.error) {
      return NextResponse.json({ error: phoneResult.error }, { status: 400 });
    }
    const storedPhone = phoneResult.phone;
    const storedName = customerName || null;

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
      const clientIp = getClientIp(request);
      const shared = await checkSharedRateLimit(clientIp);
      const limited = shared ? !shared.success : isRateLimited(clientIp);
      if (limited) {
        return NextResponse.json(
          { error: 'Too many requests. Please wait a minute before trying again.' },
          { status: 429 }
        );
      }

      const turnstile = await verifyTurnstileToken(body.turnstileToken, clientIp);
      if (!turnstile.success) {
        return NextResponse.json(
          { error: 'Security check failed. Please refresh the page and try again.' },
          { status: 403 }
        );
      }
    }

    // 1. Lookup business
    let { data: business, error: bizErr } = await supabaseAdmin
      .from('businesses')
      .select('id, owner_id, name, slug, services, is_active, timezone, reset_time')
      .eq('slug', slug)
      .maybeSingle();

    if (bizErr?.code === '42703') {
      const fallback = await supabaseAdmin
        .from('businesses')
        .select('id, owner_id, name, slug, services, is_active')
        .eq('slug', slug)
        .maybeSingle();
      business = fallback.data;
      bizErr = fallback.error;
    }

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

    // Never trust a client-supplied branch id: it must belong to this business and be active.
    if (branchId !== null && branchId !== undefined) {
      if (typeof branchId !== 'string') {
        return NextResponse.json({ error: 'Invalid branch selected.' }, { status: 400 });
      }
      const { data: branch, error: branchErr } = await supabaseAdmin
        .from('branches')
        .select('id, business_id, is_active')
        .eq('id', branchId)
        .maybeSingle();

      if (branchErr || !branch || branch.business_id !== business.id || branch.is_active === false) {
        return NextResponse.json({ error: 'Invalid branch selected.' }, { status: 400 });
      }
    }

    const allowedServices = normalizeServicesList(business.services);
    const serviceType = allowedServices.includes(requestedService)
      ? requestedService
      : allowedServices[0];

    // 2. Lookup or create today's queue using business timezone & reset_time
    const today = getBusinessDate(business.timezone || 'UTC', business.reset_time || '00:00');
    let queueQuery = supabaseAdmin
      .from('queues')
      .select('id, is_open, current_token')
      .eq('business_id', business.id)
      .eq('date', today);

    queueQuery = branchId ? queueQuery.eq('branch_id', branchId) : queueQuery.is('branch_id', null);
    let { data: queue } = await queueQuery.maybeSingle();

    if (!queue) {
      const { data: createdQueue, error: createQErr } = await supabaseAdmin
        .from('queues')
        .insert({ business_id: business.id, branch_id: branchId, date: today, current_token: 0, is_open: true })
        .select('id, is_open, current_token')
        .single();

      if (createQErr) {
        let retryQuery = supabaseAdmin
          .from('queues')
          .select('id, is_open, current_token')
          .eq('business_id', business.id)
          .eq('date', today);
        retryQuery = branchId ? retryQuery.eq('branch_id', branchId) : retryQuery.is('branch_id', null);
        const { data: retryQ } = await retryQuery.maybeSingle();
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

    // Prevent the same phone number from holding multiple active tokens.
    // NOTE: never return the existing token id/number here — that would let anyone
    // probe a phone number and learn whether it is queued (plus its access link).
    if (!isWalkin && storedPhone) {
      const { data: existingActive } = await supabaseAdmin
        .from('tokens')
        .select('id')
        .eq('queue_id', queue.id)
        .eq('phone', storedPhone)
        .in('status', ['waiting', 'serving'])
        .limit(1)
        .maybeSingle();

      if (existingActive) {
        return NextResponse.json(
          {
            error:
              'This phone number already has an active token in this queue. Open your existing token link, or ask the counter staff for help.',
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

    // 4. Atomic token generation via RPC, with collision-retry fallback
    try {
      const { data: rpcTokens, error: rpcErr } = await supabaseAdmin.rpc('generate_daily_token', {
        p_business_id: business.id,
        p_branch_id: branchId,
        p_business_date: today,
        p_customer_name: storedName,
        p_phone: storedPhone,
        p_service_type: serviceType,
      });

      if (!rpcErr && Array.isArray(rpcTokens) && rpcTokens.length > 0) {
        const insertedToken = rpcTokens[0];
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

      const isMissingRpc = rpcErr && (rpcErr.code === 'PGRST202' || rpcErr.code === '42883');
      if (rpcErr && !isMissingRpc) {
        throw rpcErr;
      }

      const maxAttempts = 5;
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
            branch_id: branchId,
            business_date: today,
            token_number: nextTokenNumber,
            customer_name: storedName,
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
