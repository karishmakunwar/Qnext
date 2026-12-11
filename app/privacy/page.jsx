import Link from 'next/link';
import { ArrowLeft, ArrowRight, ShieldCheck, Database, EyeOff, Trash2 } from 'lucide-react';
import { pageSeo } from '@/lib/seo';

export const metadata = pageSeo({
  path: '/privacy',
  title: 'Privacy Policy — Qnext',
  description: 'How Qnext collects, uses, and protects your account and queue data.',
  keywords: ['Qnext privacy policy', 'queue data privacy', 'customer data protection'],
});

const PRIVACY_HIGHLIGHTS = [
  {
    icon: Database,
    title: 'Minimal Data Collection',
    desc: 'We collect only what is needed to run your queue: owner email/business profile and customer name, service choice, and optional WhatsApp number.',
  },
  {
    icon: EyeOff,
    title: 'Zero Third-Party Selling',
    desc: 'We never sell, rent, or share business or customer phone numbers with advertisers or data brokers.',
  },
  {
    icon: ShieldCheck,
    title: 'Row-Level Isolation',
    desc: 'Each business counter is isolated at the database level so only the verified owner can view their customer queue.',
  },
  {
    icon: Trash2,
    title: 'Control & Deletion',
    desc: 'Business owners can update their profile anytime or request complete account and data deletion via email.',
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#172554] flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E0E7FF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center shrink-0">
            <img
              src="/qnext.jpeg"
              alt="Qnext"
              className="h-8 sm:h-10 w-auto object-contain mix-blend-multiply select-none"
            />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172554]/75 hover:text-[#172554] px-3 py-2 rounded-lg hover:bg-[#F0F4FF] transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <Link
              href="/signup"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold bg-gradient-to-r from-[#2563EB] to-[#4F46E5] hover:opacity-95 text-white px-4 py-2.5 rounded-xl shadow-md shadow-indigo-500/20 transition"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative bg-[#F0F4FF] py-14 sm:py-18 overflow-hidden border-b border-[#E0E7FF]">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
          >
            <svg
              viewBox="0 0 1440 480"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
            >
              <path
                d="M0,180 C280,90 520,250 820,170 C1080,100 1260,50 1440,120 L1440,480 L0,480 Z"
                fill="#E0E7FF"
                fillOpacity="0.65"
              />
              <path
                d="M0,330 C360,240 680,390 1020,290 C1220,235 1340,270 1440,230 L1440,480 L0,480 Z"
                fill="#C7D2FE"
                fillOpacity="0.4"
              />
            </svg>
          </div>

          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#2563EB]">
              Legal &amp; Privacy
            </p>
            <h1 className="text-3xl sm:text-5xl font-black text-[#172554] tracking-tight">
              Privacy Policy
            </h1>
            <p className="text-sm sm:text-base text-[#172554]/75 max-w-2xl mx-auto leading-relaxed">
              Clear, straightforward rules on how Qnext collects, uses, and protects business and customer information.
            </p>
            <p className="text-xs text-slate-500 pt-1">Last updated: December 2026</p>
          </div>
        </section>

        {/* Key Highlights */}
        <section className="py-12 sm:py-16 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-12">
              {PRIVACY_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-6 rounded-2xl bg-[#F0F4FF]/55 border border-[#E0E7FF] space-y-2.5"
                  >
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h2 className="text-base font-extrabold text-[#172554]">{item.title}</h2>
                    <p className="text-xs sm:text-sm text-[#172554]/75 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Detailed Policy */}
            <div className="bg-white rounded-3xl border border-[#E0E7FF] shadow-xs p-6 sm:p-10 space-y-7">
              <section className="space-y-2 text-sm text-[#172554]/80 leading-relaxed">
                <h2 className="text-base sm:text-lg font-extrabold text-[#172554]">
                  1. Information We Collect
                </h2>
                <p>
                  When business owners sign in with Google or email, Qnext collects your name, email address, and business profile details (business name, category, and queue settings) strictly to create and manage your virtual queue dashboard.
                </p>
                <p>
                  When walk-in customers join a queue, we collect only their display name, service selection, and phone number (optional for staff-added walk-ins) to generate a live queue token and enable turn-alert notifications.
                </p>
              </section>

              <section className="space-y-2 text-sm text-[#172554]/80 leading-relaxed">
                <h2 className="text-base sm:text-lg font-extrabold text-[#172554]">
                  2. How We Use Information
                </h2>
                <p>
                  We use your information solely to operate live queue synchronization, generate QR standee posters, and display real-time token status updates. We never sell, rent, or share your data with third-party advertisers.
                </p>
              </section>

              <section className="space-y-2 text-sm text-[#172554]/80 leading-relaxed">
                <h2 className="text-base sm:text-lg font-extrabold text-[#172554]">
                  3. Data Storage &amp; Security
                </h2>
                <p>
                  Authentication and queue records are stored using Supabase with Row-Level Security (RLS) so only authorized business owners can manage their counter queues and customer details. Public token tracking endpoints exclude customer phone numbers.
                </p>
              </section>

              <section className="space-y-2 text-sm text-[#172554]/80 leading-relaxed">
                <h2 className="text-base sm:text-lg font-extrabold text-[#172554]">
                  4. Contact &amp; Data Deletion
                </h2>
                <p>
                  You can update or request deletion of your business account and queue data at any time by contacting us at{' '}
                  <a
                    href="mailto:qnext055@gmail.com"
                    className="text-[#2563EB] font-semibold hover:underline"
                  >
                    qnext055@gmail.com
                  </a>
                  .
                </p>
              </section>
            </div>
          </div>
        </section>

        {/* Bottom Dark Navy Bar */}
        <section className="bg-[#172554] text-white py-10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
            <p className="text-slate-300">
              Also see our{' '}
              <Link href="/security" className="text-sky-300 font-semibold hover:underline">
                Security &amp; Data Safety
              </Link>{' '}
              and{' '}
              <Link href="/terms" className="text-sky-300 font-semibold hover:underline">
                Terms of Service
              </Link>
              .
            </p>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white font-bold rounded-xl"
            >
              <span>Get Free QR Kit</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
