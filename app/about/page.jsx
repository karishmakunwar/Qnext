import Link from 'next/link';
import AboutWhyChooseSection from '@/components/AboutWhyChooseSection';
import { pageSeo } from '@/lib/seo';
import {
  ArrowLeft,
  ArrowRight,
  QrCode,
  UserPlus,
  Activity,
  Bell,
  Stethoscope,
  Scissors,
  Utensils,
  FlaskConical,
  Wrench,
  Target,
  Compass,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Globe,
  AlertCircle,
} from 'lucide-react';

export const metadata = pageSeo({
  path: '/about',
  title: 'About Qnext — Smart Virtual Queue Management',
  description:
    'Learn how Qnext makes everyday queues smarter, simpler, and more convenient for customers and businesses.',
  keywords: [
    'about Qnext',
    'queue management company',
    'virtual queue software India',
    'digital queue platform',
  ],
});

const STORY_PROBLEMS = [
  'Long waiting times with no clear estimate',
  'Unorganised physical queues crowding the counter',
  'Uncertainty about when a customer’s turn will arrive',
  'Inefficient manual queue management for staff',
];

const JOURNEY_STEPS = [
  {
    step: '01',
    icon: QrCode,
    title: 'Scan the QR code',
    desc: 'Customers scan your counter QR standee using their regular smartphone camera.',
  },
  {
    step: '02',
    icon: UserPlus,
    title: 'Join the queue',
    desc: 'Enter name, phone number, and service selection to receive an instant digital token.',
  },
  {
    step: '03',
    icon: Activity,
    title: 'Track your position',
    desc: 'Watch live queue progress and estimated wait time right in the mobile browser.',
  },
  {
    step: '04',
    icon: Bell,
    title: 'Get notified',
    desc: 'Receive timely WhatsApp turn alerts when your spot is about to arrive.',
  },
];

const INDUSTRIES = [
  {
    icon: Stethoscope,
    title: 'Healthcare & Clinics',
    desc: 'Keep waiting rooms calm and let patients wait comfortably until their token is called.',
  },
  {
    icon: Scissors,
    title: 'Salons & Spas',
    desc: 'Reduce lobby crowding while walk-in clients browse nearby and return right on time.',
  },
  {
    icon: Utensils,
    title: 'Cafes & Restaurants',
    desc: 'Manage party-size waitlists and pickup counters smoothly during peak hours.',
  },
  {
    icon: FlaskConical,
    title: 'Diagnostic Centres',
    desc: 'Organise sample collection and report pickups with fair, chronological tokens.',
  },
  {
    icon: Wrench,
    title: 'Retail & Service Centres',
    desc: 'Eliminate drop-off counter confusion with transparent, live queue tracking.',
  },
];

const CORE_VALUES = [
  {
    icon: Sparkles,
    title: 'Simplicity',
    desc: 'Technology should be easy to use.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparency',
    desc: 'Customers should know their queue status.',
  },
  {
    icon: TrendingUp,
    title: 'Efficiency',
    desc: 'Better organisation saves time.',
  },
  {
    icon: Globe,
    title: 'Accessibility',
    desc: 'Queue management should be available to businesses of all sizes.',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#172554] flex flex-col">
      {/* Top Navigation */}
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
        {/* Section 1: Hero Section */}
        <section className="relative bg-[#F0F4FF] py-14 sm:py-20 lg:py-24 overflow-hidden border-b border-[#E0E7FF]">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
          >
            <svg
              viewBox="0 0 1440 600"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
            >
              <path
                d="M0,180 C260,90 480,260 760,190 C1040,120 1240,40 1440,110 L1440,600 L0,600 Z"
                fill="#E0E7FF"
                fillOpacity="0.65"
              />
              <path
                d="M0,360 C340,260 620,420 960,320 C1180,255 1330,290 1440,250 L1440,600 L0,600 Z"
                fill="#C7D2FE"
                fillOpacity="0.4"
              />
            </svg>
          </div>

          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#2563EB]">
              About Qnext
            </p>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-[#172554] tracking-tight leading-[1.12]">
              Your Time Matters.{' '}
              <span className="text-[#2563EB]">Waiting Doesn&apos;t.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#172554]/80 leading-relaxed max-w-2xl mx-auto">
              Qnext makes everyday queues smarter, simpler, and more convenient for both customers and businesses. We replace crowded lobbies, paper registers, and guesswork with a single QR standee and a live browser token — so people can wait freely and businesses can serve calmly.
            </p>
          </div>
        </section>

        {/* Section 2: Our Story */}
        <section className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="rounded-2xl overflow-hidden border border-[#E0E7FF] shadow-lg shadow-indigo-950/5">
                <img
                  src="/tokenimage.jpeg"
                  alt="Organised counter check-in with Qnext"
                  className="w-full h-72 sm:h-80 object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#2563EB]">
                Our Story
              </p>
              <h2 className="text-2xl sm:text-4xl font-black text-[#172554] tracking-tight">
                Why we built Qnext
              </h2>
              <p className="text-sm sm:text-base text-[#172554]/75 leading-relaxed">
                Everyday visits to clinics, salons, cafes, and service desks often turn into frustrating waiting experiences. Qnext was created to replace guesswork with an organised, predictable flow:
              </p>

              <ul className="space-y-3 pt-1">
                {STORY_PROBLEMS.map((problem) => (
                  <li
                    key={problem}
                    className="flex items-start gap-2.5 text-sm text-[#172554]/80"
                  >
                    <AlertCircle className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" />
                    <span>{problem}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Section 3: Our Mission & Vision */}
        <section className="py-16 sm:py-20 bg-[#F0F4FF]/60 border-y border-[#E0E7FF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl border border-[#E0E7FF] p-7 sm:p-9 shadow-xs space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white flex items-center justify-center">
                  <Target className="w-5 h-5" />
                </div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#2563EB]">
                  Our Mission
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-[#172554] tracking-tight">
                  Make queue management effortless for everyone.
                </h2>
                <p className="text-sm text-[#172554]/70 leading-relaxed">
                  Give every local business a simple tool to manage walk-ins fairly without hardware or setup headaches.
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-[#E0E7FF] p-7 sm:p-9 shadow-xs space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-[#E0E7FF] text-[#4F46E5] flex items-center justify-center">
                  <Compass className="w-5 h-5" />
                </div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#4F46E5]">
                  Our Vision
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-[#172554] tracking-tight">
                  A world where waiting for services feels organised, predictable and stress-free.
                </h2>
                <p className="text-sm text-[#172554]/70 leading-relaxed">
                  Where customers spend their time freely instead of standing in crowded lobbies.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: How Qnext Works */}
        <section className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#2563EB]">
                How Qnext Works
              </p>
              <h2 className="text-2xl sm:text-4xl font-black text-[#172554] tracking-tight mt-2">
                Four simple steps from scan to service
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              {JOURNEY_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="bg-[#F0F4FF]/60 rounded-2xl border border-[#E0E7FF] p-6 flex flex-col justify-between space-y-4 hover:border-[#2563EB]/50 transition"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-xs font-extrabold text-[#4F46E5]">
                        Step {item.step}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#172554]">{item.title}</h3>
                      <p className="text-xs sm:text-sm text-[#172554]/70 mt-1.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 5: Who We Serve */}
        <section className="py-16 sm:py-20 bg-[#F0F4FF]/60 border-y border-[#E0E7FF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#2563EB]">
                Who We Serve
              </p>
              <h2 className="text-2xl sm:text-4xl font-black text-[#172554] tracking-tight mt-2">
                Built for every walk-in counter
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {INDUSTRIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="group bg-white rounded-2xl border border-[#E0E7FF] p-6 shadow-xs hover:border-[#2563EB]/60 hover:shadow-md hover:-translate-y-0.5 transition-all space-y-3"
                  >
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#E0E7FF] to-[#F0F4FF] text-[#2563EB] flex items-center justify-center group-hover:scale-105 transition">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-extrabold text-[#172554]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#172554]/70 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 6: Why Choose Qnext? (Interactive Demo + Mobile Accordion) */}
        <AboutWhyChooseSection />

        {/* Section 7: Our Core Values */}
        <section className="py-16 sm:py-20 bg-[#F0F4FF]/60 border-t border-[#E0E7FF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#4F46E5]">
                Our Core Values
              </p>
              <h2 className="text-2xl sm:text-4xl font-black text-[#172554] tracking-tight mt-2">
                What guides every feature we build
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CORE_VALUES.map((val) => {
                const Icon = val.icon;
                return (
                  <div
                    key={val.title}
                    className="bg-white rounded-2xl border border-[#E0E7FF] p-6 shadow-xs space-y-2.5"
                  >
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-extrabold text-[#172554]">{val.title}</h3>
                    <p className="text-xs sm:text-sm text-[#172554]/70 leading-relaxed">
                      {val.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 8: Final Call to Action */}
        <section className="bg-[#172554] text-white py-16 sm:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
              Ready to Make Waiting Smarter?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
              Experience a simpler way to manage queues and improve customer experiences.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-[#2563EB] to-[#4F46E5] hover:opacity-95 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-indigo-950/30 transition"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs sm:text-sm font-bold rounded-xl transition"
              >
                <span>Explore Qnext</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
