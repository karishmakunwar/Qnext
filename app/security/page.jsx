import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Lock,
  EyeOff,
  Server,
  QrCode,
  UserCheck,
  CheckCircle2,
} from 'lucide-react';
import { pageSeo } from '@/lib/seo';

export const metadata = pageSeo({
  path: '/security',
  title: 'Security & Data Safety — Qnext',
  description: 'How Qnext protects business queues and customer phone numbers.',
  keywords: [
    'Qnext security',
    'queue data safety',
    'row level security queue app',
    'secure token system',
  ],
});

const SECURITY_PILLARS = [
  {
    icon: Lock,
    title: 'Row-Level Security (RLS)',
    desc: 'Every business counter is isolated at the database level. Only the authenticated business owner can view or manage their queue and customer tokens.',
  },
  {
    icon: EyeOff,
    title: 'Zero Public Phone Exposure',
    desc: 'Customer WhatsApp numbers are never exposed on public token status pages or open API responses. Public tracking links return only token number and status.',
  },
  {
    icon: Server,
    title: 'Server-Side Validation & Rate Limiting',
    desc: 'Token creation runs through hardened server endpoints with input validation, duplicate-token checks, and automated rate limiting to prevent queue spam.',
  },
  {
    icon: ShieldCheck,
    title: 'Encrypted HTTPS & Safe Links',
    desc: 'All traffic is encrypted in transit over HTTPS with strict security headers (X-Frame-Options, Referrer-Policy, and URL protocol sanitization).',
  },
];

const DATA_FLOW_STEPS = [
  {
    step: '01',
    icon: QrCode,
    title: 'Customer Scans QR',
    desc: 'Name and phone number are submitted directly to our hardened server API — never stored in public browser storage.',
  },
  {
    step: '02',
    icon: Server,
    title: 'Server Sanitizes & Isolates',
    desc: 'Public tracking pages receive only token number and queue status. Phone numbers stay locked behind RLS.',
  },
  {
    step: '03',
    icon: UserCheck,
    title: 'Owner-Only Access',
    desc: 'Only the verified business owner signed into their dashboard can view customer contact details for turn alerts.',
  },
];

export default function SecurityPage() {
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
        {/* 1. Hero Section */}
        <section className="relative bg-[#F0F4FF] py-14 sm:py-20 overflow-hidden border-b border-[#E0E7FF]">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
          >
            <svg
              viewBox="0 0 1440 520"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
            >
              <path
                d="M0,180 C280,90 520,250 820,170 C1080,100 1260,50 1440,120 L1440,520 L0,520 Z"
                fill="#E0E7FF"
                fillOpacity="0.65"
              />
              <path
                d="M0,340 C360,250 680,400 1020,300 C1220,245 1340,280 1440,240 L1440,520 L0,520 Z"
                fill="#C7D2FE"
                fillOpacity="0.4"
              />
            </svg>
          </div>

          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#2563EB]">
              Security &amp; Data Safety
            </p>
            <h1 className="text-3xl sm:text-5xl font-black text-[#172554] tracking-tight leading-[1.12]">
              Built to keep your counter &amp;{' '}
              <span className="text-[#2563EB]">customer data safe.</span>
            </h1>
            <p className="text-sm sm:text-lg text-[#172554]/75 leading-relaxed max-w-2xl mx-auto">
              Qnext is engineered with strict database isolation, server-side validation, and zero public phone exposure so local businesses can run digital queues with complete confidence.
            </p>
          </div>
        </section>

        {/* 2. Core Security Pillars */}
        <section className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#2563EB]">
                Protection Layers
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-[#172554] tracking-tight mt-2">
                Defense-in-depth at every layer
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {SECURITY_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-6 sm:p-7 rounded-2xl bg-[#F0F4FF]/55 border border-[#E0E7FF] space-y-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-extrabold text-[#172554]">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#172554]/75 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. How Customer Data Flows Safely */}
        <section className="py-16 sm:py-20 bg-[#F0F4FF]/60 border-y border-[#E0E7FF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#4F46E5]">
                Privacy Architecture
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-[#172554] tracking-tight mt-2">
                How customer phone numbers stay private
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {DATA_FLOW_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="bg-white rounded-2xl border border-[#E0E7FF] p-6 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-[#E0E7FF]/80 text-[#2563EB] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-xs font-extrabold text-[#4F46E5]">
                        Step {item.step}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#172554]">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#172554]/70 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 bg-white rounded-2xl border border-[#C7D2FE] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5 sm:mt-0" />
                <p className="text-xs sm:text-sm font-semibold text-[#172554]/85">
                  We never sell, rent, or share customer phone numbers with third-party advertisers.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-bold shrink-0">
                <Link href="/privacy" className="text-[#2563EB] hover:underline">
                  Privacy Policy →
                </Link>
                <Link href="/terms" className="text-[#2563EB] hover:underline">
                  Terms →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Bottom Dark Navy CTA & Responsible Disclosure */}
        <section className="bg-[#172554] text-white py-14 sm:py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                Found a security issue or have questions?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
                Report vulnerabilities or privacy requests directly to{' '}
                <a
                  href="mailto:qnext055@gmail.com"
                  className="text-sky-300 font-semibold hover:underline"
                >
                  qnext055@gmail.com
                </a>
              </p>
            </div>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#2563EB] to-[#4F46E5] hover:opacity-95 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-indigo-950/30 transition shrink-0"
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
