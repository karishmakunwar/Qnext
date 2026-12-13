import { createClient } from '@supabase/supabase-js';

// Fail fast if this module is ever pulled into a client bundle.
if (typeof window !== 'undefined') {
  throw new Error('supabaseAdmin is server-only and must not be imported in client code.');
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

/**
 * Server-only Supabase admin client (bypasses RLS).
 * NEVER import this file in client components ('use client').
 */
export const supabaseAdmin =
  supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    : null;
