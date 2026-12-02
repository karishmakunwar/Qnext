'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { requireOwnerSession, signOutUser } from '@/lib/auth';
import BusinessProfileForm from '@/components/BusinessProfileForm';
import { LogOut, Sparkles } from 'lucide-react';

export default function OnboardingPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function init() {
      const { user: currentUser, redirected } = await requireOwnerSession(router, {
        requireBusiness: false,
      });

      if (!redirected && active) {
        setUser(currentUser);
        setLoading(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="flex items-center">
            <img
              src="/qnext.jpeg"
              alt="Qnext"
              className="h-9 w-auto object-contain mix-blend-multiply select-none"
            />
          </Link>

          <button
            type="button"
            onClick={() => signOutUser(router)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 bg-white px-3 py-2 rounded-xl border border-slate-200 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Setup Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 p-6 sm:p-8">
          <div className="mb-6 pb-5 border-b border-slate-100">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
              <Sparkles className="w-3 h-3" />
              Step 1 of 1 • Quick Setup
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight mt-3">
              Set up your counter queue
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Signed in as <span className="font-semibold text-slate-700">{user?.email}</span>. Fill these details to generate your printable QR poster.
            </p>
          </div>

          <BusinessProfileForm mode="create" user={user} />
        </div>
      </div>
    </div>
  );
}
