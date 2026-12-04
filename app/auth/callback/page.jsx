'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getOwnerBusiness, resolvePostAuthRoute } from '@/lib/auth';
import {
  PENDING_BUSINESS_STORAGE_KEY,
  createOwnerBusinessAndQueue,
} from '@/lib/businessConfig';
import { toast } from 'sonner';

/**
 * Handles OAuth callback redirects (Google Sign-In) and routes the owner
 * to /dashboard, /dashboard/qr?welcome=1, or /onboarding.
 */
export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function handleCallback() {
      if (!supabase) {
        router.replace('/login');
        return;
      }

      try {
        const params = new URLSearchParams(window.location.search);
        const oauthError = params.get('error_description') || params.get('error');
        if (oauthError) {
          toast.error(oauthError);
          router.replace('/login');
          return;
        }

        const code = params.get('code');
        let {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user && code) {
          const { data: exchanged, error: exchangeErr } =
            await supabase.auth.exchangeCodeForSession(code);
          if (exchangeErr) throw exchangeErr;
          user = exchanged?.user || null;
        }

        if (!user) {
          router.replace('/login');
          return;
        }

        const rawPending = window.localStorage.getItem(PENDING_BUSINESS_STORAGE_KEY);
        if (rawPending) {
          const existingBiz = await getOwnerBusiness(user.id);
          if (!existingBiz) {
            try {
              const pending = JSON.parse(rawPending);
              if (pending?.name) {
                await createOwnerBusinessAndQueue({
                  userId: user.id,
                  name: pending.name,
                  categoryId: pending.categoryId,
                  avgWaitMins: pending.avgWaitMins,
                  services: pending.services,
                });
                window.localStorage.removeItem(PENDING_BUSINESS_STORAGE_KEY);
                toast.success('Signed in with Google! Your QR poster is ready.');
                if (active) router.replace('/dashboard/qr?welcome=1');
                return;
              }
            } catch (pendingErr) {
              console.error('Pending business creation failed:', pendingErr);
            }
          }
          window.localStorage.removeItem(PENDING_BUSINESS_STORAGE_KEY);
        }

        const targetRoute = await resolvePostAuthRoute(user);
        if (active) router.replace(targetRoute);
      } catch (err) {
        console.error('Auth callback error:', err);
        toast.error('Google sign in failed. Please try again.');
        if (active) router.replace('/login');
      }
    }

    handleCallback();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 text-center">
      <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent mb-3" />
      <p className="text-sm font-semibold text-slate-700">Completing sign in...</p>
    </div>
  );
}
