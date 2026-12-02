import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

const SAFE_TOKEN_COLUMNS =
  'id, queue_id, business_id, token_number, customer_name, service_type, status, created_at';

/**
 * Race-condition-safe token creation endpoint.
 * Retries automatically if concurrent requests collide on (queue_id, token_number).
 */
export async function POST(request) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Database client is not configured.' }, { status: 500 });
    }

    const body = await request.json();
    const slug = (body?.slug || '').trim().toLowerCase();
    const customerName = (body?.customerName || '').trim();
    const rawPhone = (body?.phone || '').trim();
    const serviceType = (body?.serviceType || 'General Service').trim();
    const isWalkin = Boolean(body?.isWalkin);

    if (!slug) {
      return NextResponse.json({ error: 'Missing business slug.' }, { status: 400 });
    }
    if (!customerName) {
      return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 });
    }

    const cleanDigits = rawPhone.replace(/\D/g, '');
    if (!isWalkin && cleanDigits.length < 10) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit WhatsApp number.' },
        { status: 400 }
      );
    }

    const storedPhone = isWalkin
      ? rawPhone || 'Walk-in (No Phone)'
      : cleanDigits.slice(-10);

    // 1. Lookup business
    const { data: business, error: bizErr } = await supabase
      .from('businesses')
      .select('id, name, slug, is_active')
      .eq('slug', slug)
      .maybeSingle();

    if (bizErr || !business) {
      return NextResponse.json({ error: 'Business not found.' }, { status: 404 });
    }

    if (business.is_active === false) {
      return NextResponse.json(
        { error: 'This business queue is currently inactive.' },
        { status: 403 }
      );
    }

    // 2. Lookup or create today's queue
    const today = new Date().toISOString().split('T')[0];
    let { data: queue } = await supabase
      .from('queues')
      .select('id, is_open, current_token')
      .eq('business_id', business.id)
      .eq('date', today)
      .maybeSingle();

    if (!queue) {
      const { data: createdQueue, error: createQErr } = await supabase
        .from('queues')
        .insert({ business_id: business.id, date: today, current_token: 0, is_open: true })
        .select('id, is_open, current_token')
        .single();

      if (createQErr) {
        // Retry read in case another request created today's queue simultaneously
        const { data: retryQ } = await supabase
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

    // 3. Insert token with collision retry on unique(queue_id, token_number)
    const maxAttempts = 5;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const { data: lastTokens } = await supabase
        .from('tokens')
        .select('token_number')
        .eq('queue_id', queue.id)
        .order('token_number', { ascending: false })
        .limit(1);

      const nextTokenNumber =
        lastTokens && lastTokens.length > 0 ? lastTokens[0].token_number + 1 : 1;

      const { data: insertedToken, error: insertErr } = await supabase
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
        return NextResponse.json({ token: insertedToken }, { status: 201 });
      }

      // 23505 = unique_violation on (queue_id, token_number) -> retry with new max
      if (insertErr?.code !== '23505') {
        throw insertErr;
      }
    }

    return NextResponse.json(
      { error: 'High traffic at the moment. Please tap again to get your token.' },
      { status: 409 }
    );
  } catch (err) {
    console.error('POST /api/tokens error:', err);
    return NextResponse.json(
      { error: 'Could not generate token. Please try again.' },
      { status: 500 }
    );
  }
}
