import { supabaseAdmin } from '@/lib/supabaseAdmin';

/**
 * Verify Bearer JWT from Authorization header and ensure the caller owns `businessId` (if provided).
 * Returns `{ user, business, errorResponse }`.
 */
export async function authenticateOwnerRequest(request, businessId = null) {
  if (!supabaseAdmin) {
    return {
      error: { message: 'Server database client is not configured.', status: 500 },
    };
  }

  const authHeader = request.headers.get('authorization') || '';
  const accessToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!accessToken) {
    return { error: { message: 'Authentication required.', status: 401 } };
  }

  const { data: authData, error: authErr } = await supabaseAdmin.auth.getUser(accessToken);
  if (authErr || !authData?.user?.id) {
    return { error: { message: 'Invalid or expired session.', status: 401 } };
  }

  const user = authData.user;
  let query = supabaseAdmin
    .from('businesses')
    .select('id, owner_id, name, slug, credits_balance')
    .eq('owner_id', user.id);

  if (businessId) {
    query = query.eq('id', businessId);
  }

  const { data: business, error: bizErr } = await query.maybeSingle();
  if (bizErr || !business) {
    return {
      error: { message: 'Business not found or access denied.', status: 403 },
    };
  }

  return { user, business, error: null };
}
