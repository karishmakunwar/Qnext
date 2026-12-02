import { supabase } from '@/lib/supabase';

/**
 * Fetch the business record owned by the given Supabase Auth user ID.
 */
export async function getOwnerBusiness(userId) {
  if (!supabase || !userId) return null;

  const { data, error } = await supabase
    .from('businesses')
    .select('*')
    .eq('owner_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Failed to fetch owner business:', error.message);
    return null;
  }

  return data;
}

/**
 * Decide where an authenticated user should go next:
 * '/dashboard' if they already registered a business, otherwise '/onboarding'.
 */
export async function resolvePostAuthRoute(user) {
  if (!user?.id) return '/login';
  const business = await getOwnerBusiness(user.id);
  return business ? '/dashboard' : '/onboarding';
}

/**
 * Protect owner/staff pages. Redirects unauthenticated users to /login,
 * and ensures business existence matches `requireBusiness`.
 */
export async function requireOwnerSession(router, { requireBusiness = true } = {}) {
  if (!supabase) return { user: null, business: null };

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    router.replace('/login');
    return { user: null, business: null, redirected: true };
  }

  const business = await getOwnerBusiness(user.id);

  if (requireBusiness && !business) {
    router.replace('/onboarding');
    return { user, business: null, redirected: true };
  }

  if (!requireBusiness && business) {
    router.replace('/dashboard');
    return { user, business, redirected: true };
  }

  return { user, business, redirected: false };
}

/**
 * Sign out the current user and navigate back to /login.
 */
export async function signOutUser(router) {
  if (supabase) {
    await supabase.auth.signOut();
  }
  router.push('/login');
}
