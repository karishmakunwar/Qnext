import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { sanitizeExternalUrl } from '@/lib/businessConfig';

/**
 * Public safe queue summary endpoint for /q/[slug].
 * Initializes today's queue if needed and returns waiting count without exposing token PII.
 */
export async function GET(_request, context) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Server database client is not configured.' },
        { status: 500 }
      );
    }

    const params = await context.params;
    const slug = (params?.slug || '').trim().toLowerCase();
    if (!slug) {
      return NextResponse.json({ error: 'Missing business slug.' }, { status: 400 });
    }

    let { data: business, error: bizError } = await supabaseAdmin
      .from('businesses')
      .select('id, name, slug, category, avg_wait_mins, services, menu_or_info_url, is_active, credits_balance')
      .eq('slug', slug)
      .maybeSingle();

    if (bizError?.code === '42703') {
      const fallback = await supabaseAdmin
        .from('businesses')
        .select('id, name, slug, category, avg_wait_mins, services, menu_or_info_url, is_active')
        .eq('slug', slug)
        .maybeSingle();
      business = fallback.data;
      bizError = fallback.error;
    }

    if (bizError || !business) {
      return NextResponse.json({ error: 'Business not found.' }, { status: 404 });
    }

    const { credits_balance: creditsBalance, ...publicBusinessFields } = business;
    const safeBusiness = {
      ...publicBusinessFields,
      menu_or_info_url: sanitizeExternalUrl(business.menu_or_info_url),
      isOutOfCredits: typeof creditsBalance === 'number' && creditsBalance <= -10,
    };

    const today = new Date().toISOString().split('T')[0];
    let { data: queue } = await supabaseAdmin
      .from('queues')
      .select('id, current_token, is_open, date')
      .eq('business_id', business.id)
      .eq('date', today)
      .maybeSingle();

    if (!queue) {
      const { data: newQ, error: createErr } = await supabaseAdmin
        .from('queues')
        .insert({ business_id: business.id, date: today, current_token: 0, is_open: true })
        .select('id, current_token, is_open, date')
        .single();

      if (createErr) {
        const { data: retryQ } = await supabaseAdmin
          .from('queues')
          .select('id, current_token, is_open, date')
          .eq('business_id', business.id)
          .eq('date', today)
          .maybeSingle();
        queue = retryQ;
      } else {
        queue = newQ;
      }
    }

    let waitingCount = 0;
    if (queue?.id) {
      const { count } = await supabaseAdmin
        .from('tokens')
        .select('id', { count: 'exact', head: true })
        .eq('queue_id', queue.id)
        .eq('status', 'waiting');
      waitingCount = count || 0;
    }

    return NextResponse.json({ business: safeBusiness, queue, waitingCount });
  } catch (err) {
    console.error('GET /api/queues/[slug] error:', err);
    return NextResponse.json({ error: 'Failed to load queue info.' }, { status: 500 });
  }
}
