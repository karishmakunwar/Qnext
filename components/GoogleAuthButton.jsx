'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

/**
 * Shared Google OAuth button for /login and /signup.
 */
export default function GoogleAuthButton({
  label = 'Continue with Google',
  disabled = false,
  onBeforeRedirect,
}) {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    if (!supabase) {
      return toast.error('Supabase is not configured. Check .env.local.');
    }

    try {
      setLoading(true);
      if (onBeforeRedirect) {
        onBeforeRedirect();
      }

      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
        },
      });

      if (error) throw error;
    } catch (err) {
      console.error(err);
      toast.error(err?.message || 'Could not start Google sign in');
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={disabled || loading}
        className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold text-sm rounded-xl shadow-xs flex items-center justify-center gap-2.5 transition active:scale-[0.99] disabled:opacity-60 cursor-pointer"
      >
        {loading ? (
          <div className="h-4 w-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
        ) : (
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
        )}
        <span>{loading ? 'Connecting to Google...' : label}</span>
      </button>

      <div className="relative flex items-center">
        <div className="flex-grow border-t border-slate-200/80" />
        <span className="shrink-0 mx-3 text-[11px] font-medium text-slate-400">
          or continue with email
        </span>
        <div className="flex-grow border-t border-slate-200/80" />
      </div>
    </div>
  );
}
