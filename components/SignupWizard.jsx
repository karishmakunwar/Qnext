'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { resolvePostAuthRoute } from '@/lib/auth';
import AuthSplitShell from '@/components/AuthSplitShell';
import GoogleAuthButton from '@/components/GoogleAuthButton';
import {
  BUSINESS_CATEGORIES,
  PENDING_BUSINESS_STORAGE_KEY,
  createOwnerBusinessAndQueue,
  getDefaultServicesForCategory,
  getDefaultWaitForCategory,
} from '@/lib/businessConfig';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Scissors,
  Stethoscope,
  Utensils,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';

const CATEGORY_ICONS = {
  salon: Scissors,
  clinic: Stethoscope,
  cafe: Utensils,
  service: Wrench,
  other: Briefcase,
};

/**
 * Two-step signup wizard (Option B):
 * Step 1: Collect business name and business type (unique QR link is auto-generated).
 * Step 2: Create account credentials to save and generate the printable QR poster.
 */
export default function SignupWizard() {
  const router = useRouter();

  const [checkingSession, setCheckingSession] = useState(true);
  const [step, setStep] = useState(1);

  // Step 1 state: Business details
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('salon');
  const [customCategory, setCustomCategory] = useState('');

  // Step 2 state: Account credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    let active = true;

    async function checkSession() {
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

    checkSession();
    return () => {
      active = false;
    };
  }, [router]);

  const selectedCategoryMeta =
    BUSINESS_CATEGORIES.find((c) => c.id === category) || BUSINESS_CATEGORIES[0];

  const resolvedCategoryLabel =
    category === 'other' && customCategory.trim()
      ? customCategory.trim()
      : selectedCategoryMeta.label;

  const handleContinueStep1 = (e) => {
    e.preventDefault();
    if (!businessName.trim()) {
      return toast.error('Please enter your business name');
    }
    setStep(2);
  };

  const handleCreateAccountAndQR = async (e) => {
    e.preventDefault();
    if (!supabase) return toast.error('Supabase is not configured.');

    const cleanEmail = email.trim();
    if (!cleanEmail) return toast.error('Please enter your email address');
    if (password.length < 6) return toast.error('Password must be at least 6 characters');

    const pendingPayload = {
      name: businessName.trim(),
      category,
      customCategory: customCategory.trim(),
      avgWaitMins: getDefaultWaitForCategory(category),
      services: getDefaultServicesForCategory(category),
    };

    try {
      setSubmitting(true);

      // Save temporarily in case email verification is enabled on Supabase
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(PENDING_BUSINESS_STORAGE_KEY, JSON.stringify(pendingPayload));
      }

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
      });

      if (error) {
        const msg = error?.message || 'Could not create your account.';
        if (msg.toLowerCase().includes('rate limit')) {
          toast.error('Email limit reached in Supabase. Turn OFF "Confirm email" in Supabase Auth settings.');
        } else {
          toast.error(msg);
        }
        return;
      }

      if (!data.session) {
        setConfirmationSent(true);
        toast.success('Verification link sent! Confirm your email to unlock your QR.');
        return;
      }

      await createOwnerBusinessAndQueue({
        userId: data.user.id,
        ...pendingPayload,
      });

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(PENDING_BUSINESS_STORAGE_KEY);
      }

      toast.success('Your QR Queue is ready!');
      router.push('/dashboard/qr?welcome=1');
    } catch (err) {
      toast.error(err?.message || 'Could not create your account. Please try again.');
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

  const signupRightPanel = (
    <img
      src="/qr-standee-studio.jpg"
      alt="Minimalist acrylic QR standee on reception counter"
      className="w-full h-full object-cover object-center"
    />
  );

  return (
    <AuthSplitShell
      rightPanel={signupRightPanel}
      leftTitle="Launch your QR queue"
      leftHighlight="in 2 minutes."
      leftSubtitle="No app downloads for walk-in customers. Print your standee and start managing your front counter right away."
    >
      {confirmationSent ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-950">Confirm your email</h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            We sent a verification link to <span className="font-semibold text-slate-900">{email}</span>. Click it, then sign in — your <span className="font-semibold text-slate-900">{businessName}</span> QR poster will be generated automatically.
          </p>
          <div className="pt-2">
            <Link
              href="/login"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition flex items-center justify-center gap-2"
            >
              <span>Go to Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Clean Segmented Progress Bar */}
          <div className="mb-5">
            <div className="flex items-center justify-between text-xs mb-2">
              <button
                type="button"
                onClick={() => step === 2 && setStep(1)}
                className={`transition ${
                  step >= 1 ? 'text-blue-600 font-semibold' : 'text-slate-400 font-medium'
                } ${step === 2 ? 'cursor-pointer hover:underline' : 'cursor-default'}`}
              >
                1. Business Info
              </button>
              <span
                className={
                  step === 2 ? 'text-blue-600 font-semibold' : 'text-slate-400 font-medium'
                }
              >
                2. Save &amp; Get QR
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="h-1.5 rounded-full bg-blue-600 transition-all" />
              <div
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  step === 2 ? 'bg-blue-600' : 'bg-slate-200'
                }`}
              />
            </div>
          </div>

          {step === 1 ? (
            <>
              <div className="mb-4">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-950 tracking-tight">
                  Set up your QR standee
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Enter your business name and category to auto-generate your queue.
                </p>
              </div>

              <form onSubmit={handleContinueStep1} className="space-y-4">
                {/* Business Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Business Name
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Royal Hair Salon"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 shadow-xs focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                    />
                  </div>
                </div>

                {/* Business Category */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Business Type
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {BUSINESS_CATEGORIES.map((cat) => {
                      const Icon = CATEGORY_ICONS[cat.id] || Building2;
                      const isSelected = category === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setCategory(cat.id)}
                          className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
                            cat.id === 'other' ? 'sm:col-span-2' : ''
                          } ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/15'
                              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition ${
                              isSelected
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <span
                              className={`block text-xs font-bold leading-tight ${
                                isSelected ? 'text-blue-950' : 'text-slate-800'
                              }`}
                            >
                              {cat.label}
                            </span>
                            <span className="block text-[11px] text-slate-400 mt-0.5 truncate">
                              {cat.subtitle}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Business Type input when 'Other' is selected */}
                {category === 'other' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Specify Business Category <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Dental Clinic, Tailor, Coaching Center"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 shadow-xs focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-sm shadow-blue-500/20 flex items-center justify-center gap-2 transition active:scale-[0.99] cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500">
                Already registered your business?{' '}
                <Link href="/login" className="text-blue-600 font-semibold hover:underline">
                  Sign In
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-950 tracking-tight">
                  Save &amp; get your QR poster
                </h2>
                <p className="text-sm text-slate-500 mt-1.5">
                  Create a login to manage your queue dashboard and download your standee.
                </p>

                {/* Selected Business Summary Pill */}
                <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{businessName}</p>
                    <p className="text-[11px] text-slate-500">{resolvedCategoryLabel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-semibold text-blue-600 hover:underline shrink-0 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <GoogleAuthButton
                  label="Continue with Google"
                  disabled={submitting}
                  onBeforeRedirect={() => {
                    if (typeof window !== 'undefined' && businessName.trim()) {
                      window.localStorage.setItem(
                        PENDING_BUSINESS_STORAGE_KEY,
                        JSON.stringify({
                          name: businessName.trim(),
                          categoryId: resolvedCategoryLabel,
                          avgWaitMins: getDefaultWaitForCategory(category),
                          services: getDefaultServicesForCategory(category),
                        })
                      );
                    }
                  }}
                />
              </div>

              <form onSubmit={handleCreateAccountAndQR} className="space-y-4">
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
                    Create Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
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
                      <span>Create &amp; Download My QR</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </>
      )}
    </AuthSplitShell>
  );
}
