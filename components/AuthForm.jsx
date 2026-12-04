'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { resolvePostAuthRoute, getOwnerBusiness } from '@/lib/auth';
import AuthSplitShell from '@/components/AuthSplitShell';
import GoogleAuthButton from '@/components/GoogleAuthButton';
import {
  PENDING_BUSINESS_STORAGE_KEY,
  createOwnerBusinessAndQueue,
} from '@/lib/businessConfig';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';

/**
 * Shared authentication form supporting both business owner login and signup.
 */
export default function AuthForm({ mode = 'login' }) {
  const router = useRouter();
  const isSignup = mode === 'signup';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkExistingSession() {
      if (!supabase) {
        if (active) setCheckingSession(false);
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (user && active) {
        const target = await resolvePostAuthRoute(user);
        router.replace(target);
        return;
      }

      if (active) setCheckingSession(false);
    }

    checkExistingSession();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supabase) return toast.error('Supabase is not configured.');

    const cleanEmail = email.trim();
    if (!cleanEmail) return toast.error('Please enter your email address');
    if (password.length < 6) return toast.error('Password must be at least 6 characters');

    try {
      setSubmitting(true);

      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });

        if (error) throw error;

        if (!data.session) {
          setConfirmationSent(true);
          toast.success('Verification email sent! Please check your inbox.');
          return;
        }

        toast.success('Account created! Let us set up your business.');
        const target = await resolvePostAuthRoute(data.user);
        router.push(target);
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) {
          toast.error(error?.message || 'Invalid email or password.');
          return;
        }

        toast.success('Welcome back!');

        // Finish pending business registration if user came back after email confirmation
        if (typeof window !== 'undefined' && data.user?.id) {
          const rawPending = window.localStorage.getItem(PENDING_BUSINESS_STORAGE_KEY);
          if (rawPending) {
            const existingBiz = await getOwnerBusiness(data.user.id);
            if (!existingBiz) {
              try {
                const pendingBiz = JSON.parse(rawPending);
                await createOwnerBusinessAndQueue({
                  userId: data.user.id,
                  ...pendingBiz,
                });
                window.localStorage.removeItem(PENDING_BUSINESS_STORAGE_KEY);
                router.push('/dashboard/qr?welcome=1');
                return;
              } catch (bizCreateErr) {
                console.error('Could not auto-create pending business:', bizCreateErr);
              }
            } else {
              window.localStorage.removeItem(PENDING_BUSINESS_STORAGE_KEY);
            }
          }
        }

        const target = await resolvePostAuthRoute(data.user);
        router.push(target);
      }
    } catch (err) {
      toast.error(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const loginRightPanel = (
    <img
      src="/login-counter.jpg"
      alt="Modern counter tablet and QR standee"
      className="w-full h-full object-cover object-center"
    />
  );

  return (
    <AuthSplitShell
      rightPanel={loginRightPanel}
      leftTitle="Your counter,"
      leftHighlight="always in sync."
      leftSubtitle="Call next tokens in one click, handle walk-ins fairly, and ping waiting customers directly on WhatsApp."
    >
      {confirmationSent ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-950">Confirm your email</h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            We sent a verification link to <span className="font-semibold text-slate-900">{email}</span>. Click the link in your inbox, then sign in to finish setting up your QR queue.
          </p>
          <div className="pt-2">
            <Link
              href="/login"
              onClick={() => setConfirmationSent(false)}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition flex items-center justify-center gap-2"
            >
              <span>Go to Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 tracking-tight">
              {isSignup ? 'Create your Qnext account' : 'Welcome back'}
            </h2>
            <p className="text-sm text-slate-500 mt-1.5">
              {isSignup
                ? 'Set up your custom QR standee and live queue dashboard in 2 minutes.'
                : 'Sign in to manage your live counter queue and printable QR standee.'}
            </p>
          </div>

          <div className="mb-4">
            <GoogleAuthButton
              label={isSignup ? 'Sign up with Google' : 'Continue with Google'}
              disabled={submitting}
            />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 shadow-xs focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-11 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 shadow-xs focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-sm shadow-blue-500/20 flex items-center justify-center gap-2 transition active:scale-[0.99] disabled:opacity-70 cursor-pointer"
            >
              {submitting ? (
                <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>{isSignup ? 'Create Free Account' : 'Sign In to Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500">
            {isSignup ? (
              <>
                Already registered your business?{' '}
                <Link href="/login" className="text-blue-600 font-semibold hover:underline">
                  Sign In
                </Link>
              </>
            ) : (
              <>
                New to Qnext?{' '}
                <Link href="/signup" className="text-blue-600 font-semibold hover:underline">
                  Create Free QR Account
                </Link>
              </>
            )}
          </div>
        </>
      )}
    </AuthSplitShell>
  );
}
