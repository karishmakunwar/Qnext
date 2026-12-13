import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { sanitizeExternalUrl } from '@/lib/businessConfig';

const SAFE_TOKEN_COLUMNS =
  'id, queue_id, business_id, token_number, customer_name, service_type, status, created_at';

/**
 * Reduce the exposed name to "First L." so that a leaked/guessed token link
 * cannot reveal a customer's full identity.
 */
function maskCustomerName(name) {
  const trimmed = (name || '').trim();
  if (!trimmed) return null;
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
}

/**
 * Public safe token status endpoint (excludes customer phone numbers).
 * Used both for initial load and polling fallback on live token pages.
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
    const tokenId = params?.tokenId;

    if (!tokenId) {
      return NextResponse.json({ error: 'Token ID is required.' }, { status: 400 });
    }

    const { data: token, error: tokenErr } = await supabaseAdmin
      .from('tokens')
      .select(SAFE_TOKEN_COLUMNS)
      .eq('id', tokenId)
      .maybeSingle();

    if (tokenErr || !token) {
      return NextResponse.json({ error: 'Token not found.' }, { status: 404 });
    }

    const [{ data: business }, { data: queue }] = await Promise.all([
      supabaseAdmin
        .from('businesses')
        .select('id, name, slug, category, avg_wait_mins, menu_or_info_url')
        .eq('id', token.business_id)
        .maybeSingle(),
      supabaseAdmin
        .from('queues')
        .select('id, current_token, is_open, date')
        .eq('id', token.queue_id)
        .maybeSingle(),
    ]);

    const safeBusiness = business
      ? {
          ...business,
          menu_or_info_url: sanitizeExternalUrl(business.menu_or_info_url),
        }
      : null;

    const safeToken = {
      ...token,
      customer_name: maskCustomerName(token.customer_name),
    };

    return NextResponse.json({ token: safeToken, business: safeBusiness, queue });
  } catch (err) {
    console.error('GET /api/tokens/[tokenId] error:', err);
    return NextResponse.json({ error: 'Failed to load token status.' }, { status: 500 });
  }
}
