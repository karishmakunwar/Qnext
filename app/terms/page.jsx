import Link from 'next/link';
import { ArrowLeft, ArrowRight, FileText, CheckCircle2, ShieldAlert, Scale } from 'lucide-react';
import { pageSeo } from '@/lib/seo';

export const metadata = pageSeo({
  path: '/terms',
  title: 'Terms of Service — Qnext',
  description: 'Terms and conditions for using Qnext virtual queue management.',
  keywords: ['Qnext terms of service', 'queue app terms', 'fair use policy'],
});

const TERMS_SUMMARY = [
  {
    icon: FileText,
    title: 'Free Early Access',
    desc: 'Core QR queue, printable standee, and counter dashboard features are free during Early Access.',
  },
  {
    icon: CheckCircle2,
    title: 'Fair Use',
    desc: 'Use Qnext only for legitimate walk-in queues and customer turn notifications.',
  },
  {
    icon: ShieldAlert,
    title: 'No Abuse or Spam',
    desc: 'Queue flooding, automated bots, or impersonating another business is strictly prohibited.',
  },
  {
    icon: Scale,
    title: 'Your Data, Your Control',
    desc: 'You retain ownership of your business profile and can request account deletion anytime.',
  },
];

export default function TermsPage() {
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
              Legal
            </p>
            <h1 className="text-3xl sm:text-5xl font-black text-[#172554] tracking-tight">
              Terms of Service
            </h1>
            <p className="text-sm sm:text-base text-[#172554]/75 max-w-2xl mx-auto leading-relaxed">
              Simple, transparent terms for businesses and customers using Qnext.
            </p>
            <p className="text-xs text-slate-500 pt-1">Last updated: December 2026</p>
          </div>
        </section>

        {/* Summary Cards + Full Terms */}
        <section className="py-12 sm:py-16 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
              {TERMS_SUMMARY.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-5 rounded-2xl bg-[#F0F4FF]/55 border border-[#E0E7FF] space-y-2"
                  >
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h2 className="text-sm font-extrabold text-[#172554]">{item.title}</h2>
                    <p className="text-xs text-[#172554]/75 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="bg-white rounded-3xl border border-[#E0E7FF] shadow-xs p-6 sm:p-10 space-y-7">
              <section className="space-y-2 text-sm text-[#172554]/80 leading-relaxed">
                <h2 className="text-base sm:text-lg font-extrabold text-[#172554]">
                  1. Using Qnext
                </h2>
                <p>
                  Qnext provides QR-based virtual queue and token management tools for businesses and walk-in customers. During Early Access, all core queue features are provided free of charge.
                </p>
              </section>

              <section className="space-y-2 text-sm text-[#172554]/80 leading-relaxed">
                <h2 className="text-base sm:text-lg font-extrabold text-[#172554]">
                  2. Business Owner Responsibilities
                </h2>
                <p>
                  Business owners are responsible for keeping their account credentials secure, providing accurate business information, and using customer WhatsApp numbers strictly for queue turn updates.
                </p>
              </section>

              <section className="space-y-2 text-sm text-[#172554]/80 leading-relaxed">
                <h2 className="text-base sm:text-lg font-extrabold text-[#172554]">
                  3. Acceptable Use
                </h2>
                <p>
                  Automated spam, queue flooding, impersonating another business, or attempting to access another business&apos;s data is strictly prohibited and may result in immediate account suspension.
                </p>
              </section>

              <section className="space-y-2 text-sm text-[#172554]/80 leading-relaxed">
                <h2 className="text-base sm:text-lg font-extrabold text-[#172554]">
                  4. Contact
                </h2>
                <p>
                  For questions about these terms, reach out at{' '}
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
              <Link href="/privacy" className="text-sky-300 font-semibold hover:underline">
                Privacy Policy
              </Link>{' '}
              and{' '}
              <Link href="/security" className="text-sky-300 font-semibold hover:underline">
                Security &amp; Data Safety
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
