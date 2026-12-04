import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy — Qnext',
  description: 'How Qnext collects, uses, and protects your account and queue data.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Slim Brand Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center shrink-0">
            <img
              src="/qnext.jpeg"
              alt="Qnext"
              className="h-7 sm:h-8 w-auto object-contain mix-blend-multiply select-none"
            />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-950 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-10 space-y-6">
          <div className="border-b border-slate-100 pb-5">
            <p className="text-xs font-extrabold uppercase tracking-widest text-blue-600">
              Legal
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight mt-1">
              Privacy Policy
            </h1>
            <p className="text-xs text-slate-400 mt-1.5">
              Last updated: December 2026
            </p>
          </div>

          <section className="space-y-2 text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base font-bold text-slate-900">1. Information We Collect</h2>
            <p>
              When business owners sign in with Google or email, Qnext collects your name, email
              address, and business profile details (business name, category, and queue settings)
              strictly to create and manage your virtual queue dashboard.
            </p>
            <p>
              When walk-in customers join a queue, we collect only their display name, service
              selection, and optional phone number to generate a live queue token and enable
              turn-alert notifications.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base font-bold text-slate-900">2. How We Use Information</h2>
            <p>
              We use your information solely to operate live queue synchronization, generate QR
              standee posters, and display real-time token status updates. We never sell, rent, or
              share your data with third-party advertisers.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base font-bold text-slate-900">3. Data Storage &amp; Security</h2>
            <p>
              Authentication and queue records are securely stored using Supabase with row-level
              access controls so only authorized business owners can manage their counter queues
              and customer details.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base font-bold text-slate-900">4. Contact &amp; Data Deletion</h2>
            <p>
              You can update or request deletion of your business account and queue data at any
              time by contacting us at{' '}
              <a
                href="mailto:kunwarkarishma454@gmail.com"
                className="text-blue-600 font-semibold hover:underline"
              >
                kunwarkarishma454@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
