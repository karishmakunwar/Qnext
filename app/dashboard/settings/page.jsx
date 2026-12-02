'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { requireOwnerSession } from '@/lib/auth';
import BusinessProfileForm from '@/components/BusinessProfileForm';
import { ArrowLeft, Settings } from 'lucide-react';

export default function BusinessSettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function init() {
      const { user: currentUser, business: ownerBiz, redirected } = await requireOwnerSession(router, {
        requireBusiness: true,
      });

      if (!redirected && active) {
        setUser(currentUser);
        setBusiness(ownerBiz);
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
    <div className="min-h-screen bg-slate-100 py-6 sm:py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>

          <span className="text-xs font-semibold text-slate-500">
            Public URL: <span className="font-bold text-slate-800">/q/{business?.slug}</span>
          </span>
        </div>

        {/* Settings Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6 pb-5 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-950">Business & Queue Settings</h1>
              <p className="text-xs text-slate-500">
                Customize your queue link, average wait time, services, and digital menu link.
              </p>
            </div>
          </div>

          <BusinessProfileForm mode="edit" user={user} initialBusiness={business} />
        </div>
      </div>
    </div>
  );
}
