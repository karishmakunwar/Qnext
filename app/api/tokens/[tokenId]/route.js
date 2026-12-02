import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

const SAFE_TOKEN_COLUMNS =
  'id, queue_id, business_id, token_number, customer_name, service_type, status, created_at';

/**
 * Public safe token status endpoint (excludes customer phone numbers).
 * Used both for initial load and polling fallback on live token pages.
 */
export async function GET(_request, context) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Database client is not configured.' }, { status: 500 });
    }

    const params = await context.params;
    const tokenId = params?.tokenId;

    if (!tokenId) {
      return NextResponse.json({ error: 'Token ID is required.' }, { status: 400 });
    }

    const { data: token, error: tokenErr } = await supabase
      .from('tokens')
      .select(SAFE_TOKEN_COLUMNS)
      .eq('id', tokenId)
      .maybeSingle();

    if (tokenErr || !token) {
      return NextResponse.json({ error: 'Token not found.' }, { status: 404 });
    }

    const [{ data: business }, { data: queue }] = await Promise.all([
      supabase
        .from('businesses')
        .select('id, name, slug, category, avg_wait_mins, menu_or_info_url')
        .eq('id', token.business_id)
        .maybeSingle(),
      supabase
        .from('queues')
        .select('id, current_token, is_open, date')
        .eq('id', token.queue_id)
        .maybeSingle(),
    ]);

    return NextResponse.json({ token, business, queue });
  } catch (err) {
    console.error('GET /api/tokens/[tokenId] error:', err);
    return NextResponse.json({ error: 'Failed to load token status.' }, { status: 500 });
  }
}
