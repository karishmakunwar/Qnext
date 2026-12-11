'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, ArrowLeftRight, Check, Users, Clock, ShieldCheck,
  Sparkles, Smartphone, Laptop, QrCode, Building2,
  Scissors, Stethoscope, Utensils, Wrench, ChevronRight,
  TrendingUp, MessageSquare, CheckCircle2, XCircle, Coins
} from 'lucide-react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const FAQS = [
  {
    id: 'item-1',
    q: 'Do customers need to download any mobile app?',
    a: 'No app download is required. Customers simply scan your counter QR code with their regular smartphone camera, and the token pass opens instantly in their browser.'
  },
  {
    id: 'item-2',
    q: 'How does the business get the QR standee?',
    a: 'You can instantly preview and download your high-resolution A4 printable QR poster from your dashboard for free. Print it and place it at your reception desk or entrance.'
  },
  {
    id: 'item-3',
    q: 'What if a customer does not have a smartphone?',
    a: 'The staff dashboard includes a "+ Add Walk-in" button. The receptionist can enter the customer name in 5 seconds to generate a token, ensuring the digital queue stays fair for everyone.'
  },
  {
    id: 'item-4',
    q: 'How does the WhatsApp alert work?',
    a: 'When a customer joins, they enter their WhatsApp number. When they are approximately 2 spots away from their turn, an automated reminder message is triggered asking them to return to the counter.'
  },
  {
    id: 'item-5',
    q: 'Is there any monthly subscription or upfront hardware cost?',
    a: 'Zero cost! Qnext is completely free with unlimited tokens during Early Access. You can run the entire system on any phone, tablet, or laptop without buying extra hardware.'
  }
];

const INDUSTRY_BLUEPRINTS = [
  {
    id: 'salon',
    title: 'Salons & Spas',
    subtitle: 'Styling & Grooming',
    summary: 'Manage customer flow effortlessly, even during weekend rush.',
    icon: Scissors,
    iconBg: 'bg-blue-50 text-blue-600',
    image: '/Modern Salon QR Queue Experience.png',
    beforeImage: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
    before: [
      'Crowded waiting sofas and frustrated walk-ins staring at chairs.',
      'Receptionists interrupted every 5 mins asking about wait times.',
    ],
    after: [
      '70% less lobby crowding while clients browse nearby shops.',
      'Live browser countdown plus WhatsApp alert 2 turns prior.',
    ],
  },
  {
    id: 'clinic',
    title: 'Diagnostic Labs & Clinics',
    subtitle: 'Healthcare Flow',
    summary: 'Keep waiting rooms calm with fair, chronological token calls.',
    icon: Stethoscope,
    iconBg: 'bg-emerald-50 text-emerald-600',
    image: '/Salon QR Check-In and Queue Tracking.png',
    beforeImage: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80',
    before: [
      'Paper registers and cramped rooms full of anxious patients.',
      'Manual name calling causing missed turns and counter disputes.',
    ],
    after: [
      'Patients wait comfortably in cars or outdoor seating areas.',
      'Fair chronological tokens with walk-in support for seniors.',
    ],
  },
  {
    id: 'cafe',
    title: 'Cafes & QSR Counters',
    subtitle: 'Tables & Pickups',
    summary: 'Turn tables faster and stop walk-aways with live wait times.',
    icon: Utensils,
    iconBg: 'bg-amber-50 text-amber-600',
    image: '/customer-mobile-pass.png',
    beforeImage: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80',
    before: [
      'Customers blocking the entrance waiting for a 4-seater table.',
      'Walk-aways because nobody knows the real waiting duration.',
    ],
    after: [
      'Instant party-size tokens paired with your digital menu link.',
      'Faster table turnover with automated turn-ready alerts.',
    ],
  },
  {
    id: 'service',
    title: 'Service Centers',
    subtitle: 'Counter Control',
    summary: 'Eliminate drop-off arguments with transparent live queue tracking.',
    icon: Wrench,
    iconBg: 'bg-violet-50 text-violet-600',
    image: '/login-counter.jpg',
    beforeImage: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    before: [
      'Arguments at drop-off counters over who arrived earlier.',
      'Long physical queues during peak weekend repair hours.',
    ],
    after: [
      'Transparent live queue tracking visible to every customer.',
      '1-click skip and complete controls keep counters moving.',
    ],
  },
];

export default function LandingPage() {
  const [demoSlug, setDemoSlug] = useState('demo-salon');
  const [globalView, setGlobalView] = useState('after');
  const [activeIndustry, setActiveIndustry] = useState('salon');

  const selectedIndustry =
    INDUSTRY_BLUEPRINTS.find((item) => item.id === activeIndustry) || INDUSTRY_BLUEPRINTS[0];
  const SelectedIcon = selectedIndustry.icon;
  const isBefore = globalView === 'before';
  const activePoints = isBefore ? selectedIndustry.before : selectedIndustry.after;

  return (
    <div className="min-h-screen overflow-x-clip bg-slate-50 text-slate-900 selection:bg-blue-600 selection:text-white">

      {/* 1. Global Sticky Navbar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          {/* Brand Wordmark */}
          <Link href="/" className="flex items-center shrink-0">
            <img
              src="/qnext.jpeg"
              alt="Qnext"
              className="h-8 sm:h-11 w-auto object-contain mix-blend-multiply select-none"
            />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-[#172554]/75">
            <a href="#two-sided" className="hover:text-[#2563EB] transition">Two-Sided Sync</a>
            <a href="#how-it-works" className="hover:text-[#2563EB] transition">How It Works</a>
            <a href="#industries" className="hover:text-[#2563EB] transition">Industry Solutions</a>
            <a href="#pricing" className="hover:text-[#2563EB] transition">Pricing</a>
            <a href="#faq" className="hover:text-[#2563EB] transition">FAQ</a>
          </nav>

          {/* Dual Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <Link
              href="/login"
              className="text-[11px] sm:text-xs font-semibold text-[#172554]/80 hover:text-[#172554] px-2 sm:px-3 py-2 rounded-lg transition whitespace-nowrap"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="text-[11px] sm:text-xs font-bold bg-gradient-to-r from-[#2563EB] to-[#4F46E5] hover:opacity-95 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl shadow-md shadow-indigo-500/20 transition active:scale-[0.98] flex items-center gap-1 sm:gap-1.5 whitespace-nowrap"
            >
              <span className="sm:hidden">Free QR Kit</span>
              <span className="hidden sm:inline">Get Free QR Kit</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>

        </div>
      </header>

      {/* 2. Hero Section with Light Blue-Lavender Background & Abstract SVG Waves */}
      <section className="relative bg-[#F0F4FF] pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden">
        {/* Subtle Overlapping Organic SVG Wave Layers */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
        >
          {/* Back Lavender-Blue Rolling Wave */}
          <svg
            viewBox="0 0 1440 640"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            <path
              d="M0,192 C240,96 420,280 720,210 C1020,140 1220,40 1440,120 L1440,640 L0,640 Z"
              fill="#E0E7FF"
              fillOpacity="0.65"
            />
            <path
              d="M0,360 C320,250 560,440 900,330 C1140,250 1310,290 1440,240 L1440,640 L0,640 Z"
              fill="#C7D2FE"
              fillOpacity="0.45"
            />
            <path
              d="M0,510 C380,430 740,560 1120,470 C1280,435 1380,455 1440,480 L1440,640 L0,640 Z"
              fill="#FFFFFF"
              fillOpacity="0.7"
            />
          </svg>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">

            {/* Left Column: The Pitch */}
            <div className="lg:col-span-6 space-y-6">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#172554] tracking-tight leading-[1.12]">
                Replace Waiting Lines with <span className="text-[#2563EB]">Smart QR Tokens</span>.
              </h1>

              <p className="text-base sm:text-lg text-[#172554]/75 max-w-xl leading-relaxed">
                Eliminate physical crowding at your front counter. Walk-in customers scan a counter QR, receive live WhatsApp turn updates, while staff advances the queue in 1-click.
              </p>

              {/* Interactive Demo Generator Bar */}
              <div className="pt-2">
                <div className="p-2 sm:p-2.5 bg-white border border-[#C7D2FE] rounded-2xl shadow-md shadow-indigo-500/5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl">
                  <div className="flex-1 px-3 py-1 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#4F46E5]/70 shrink-0" />
                    <input
                      type="text"
                      value={demoSlug}
                      onChange={(e) => setDemoSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                      placeholder="Enter business handle (e.g. royal-salon)"
                      className="w-full text-xs sm:text-sm font-semibold text-[#172554] placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                  <Link
                    href={`/q/${demoSlug || 'demo-salon'}`}
                    className="px-5 py-3 bg-gradient-to-r from-[#2563EB] to-[#4F46E5] hover:opacity-95 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-indigo-500/25 transition text-center flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <span>Test Customer View</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#172554]/70">
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2563EB]" /> Free Printable Standee
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2563EB]" /> Zero Upfront Cost
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2563EB]" /> 2-Minute Setup
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Clean Hero Image */}
            <div className="lg:col-span-6">
              <div className="relative rounded-xl overflow-hidden border border-[#C7D2FE] bg-white shadow-2xl shadow-indigo-950/10">
                <img
                  src="/Modern Salon QR Queue Experience.png"
                  alt="Modern Counter QR Queue Experience"
                  className="w-full h-auto object-cover rounded-xl"
                />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. The Complete Two-Sided System */}
      <section id="two-sided" className="py-20 bg-white border-y border-[#E0E7FF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold text-[#2563EB] uppercase tracking-widest bg-[#E0E7FF]/70 px-3 py-1 rounded-full border border-[#C7D2FE]">
              Realtime Synchronization
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#172554] tracking-tight mt-3">
              The Complete Two-Sided System — In Perfect Sync
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              Customers follow their turn live from their mobile browser without downloading apps, while staff calls, completes, or skips tokens in 1-click.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">

            {/* Side A: Customer Mobile Experience (Full-Bleed Image + Text Overlay) */}
            <div className="group relative rounded-2xl overflow-hidden h-[360px] sm:h-[420px] shadow-xl shadow-slate-900/10 border border-slate-200/80">
              <img
                src="/customer-mobile-pass.png"
                alt="Customer conveniently checking live token pass on smartphone"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/20" />

              <div className="absolute bottom-5 left-5 right-5 space-y-3">
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                    Customers see their live turn
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200/90 mt-0.5">
                    No app needed — opens right in their phone browser.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 text-[11px] font-bold text-white">
                  <span className="px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-md border border-white/20">
                    Zero App Install
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-md border border-white/20">
                    Live Number Sync
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-md border border-white/20">
                    WhatsApp Alert
                  </span>
                </div>
              </div>
            </div>

            {/* Side B: Staff Reception Console (Full-Bleed Image + Text Overlay) */}
            <div className="group relative rounded-2xl overflow-hidden h-[360px] sm:h-[420px] shadow-xl shadow-slate-900/10 border border-slate-200/80">
              <img
                src="https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1000&q=80"
                alt="Front desk receptionist managing live queue dashboard on counter"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/20" />

              <div className="absolute bottom-5 left-5 right-5 space-y-3">
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                    Staff call the next person in 1 click
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200/90 mt-0.5">
                    Add walk-ins easily and keep your front desk calm.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 text-[11px] font-bold text-white">
                  <span className="px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-md border border-white/20">
                    1-Click Calling
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-md border border-white/20">
                    Add Walk-Ins
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-md border border-white/20">
                    Audio Chimes
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Up & Running in 2 Minutes */}
      <section id="how-it-works" className="py-20 bg-[#F0F4FF]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-extrabold text-[#2563EB] uppercase tracking-widest bg-[#E0E7FF]/70 px-3 py-1 rounded-full border border-[#C7D2FE]">
              Simple 3-Step Flow
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#172554] tracking-tight mt-3">
              Up & Running at Your Front Desk in 2 Minutes
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              No expensive tablet stands, no POS integration required. Just a printed QR standee and a web browser.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

            {/* Step 1 */}
            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:border-blue-500 transition flex flex-col">
              <div className="h-48 w-full bg-slate-900 relative">
                <img
                  src="/Salon QR Check-In and Queue Tracking.png"
                  alt="Customer Scanning QR Standee"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3.5 left-3.5 bg-blue-600 text-white text-[11px] font-black px-2.5 py-0.5 rounded-md">
                  Step 01
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Place Standee & Scan</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Print the auto-generated QR code standee and place it at your entrance. Customers scan using their normal phone camera.
                  </p>
                </div>
                <p className="text-[11px] font-bold text-blue-600 mt-4">Zero App Download Needed</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:border-blue-500 transition flex flex-col">
              <div className="h-48 w-full bg-slate-900 relative">
                <img
                  src="https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=600&q=80"
                  alt="Customer Checking Token on Phone"
                  className="w-full h-full object-cover opacity-90"
                />
                <span className="absolute top-3.5 left-3.5 bg-blue-600 text-white text-[11px] font-black px-2.5 py-0.5 rounded-md">
                  Step 02
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Instant Live Browser Token</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Customer enters their name and phone, receiving a digital pass with live queue countdown, position, and wait estimate.
                  </p>
                </div>
                <p className="text-[11px] font-bold text-blue-600 mt-4">Realtime WebSockets Sync</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:border-blue-500 transition flex flex-col">
              <div className="h-48 w-full bg-slate-900 relative">
                <img
                  src="https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=600&q=80"
                  alt="Staff Calling Next Customer"
                  className="w-full h-full object-cover opacity-90"
                />
                <span className="absolute top-3.5 left-3.5 bg-blue-600 text-white text-[11px] font-black px-2.5 py-0.5 rounded-md">
                  Step 03
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Automated 1-Tap Ping</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Staff taps "Call Next" on their dashboard. The customer's screen updates instantly and sends a WhatsApp reminder.
                  </p>
                </div>
                <p className="text-[11px] font-bold text-blue-600 mt-4">SMS & WhatsApp Alerts</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. Built for Counter-Driven Walk-In Businesses */}
      <section id="industries" className="py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <span className="text-xs font-extrabold text-[#2563EB] uppercase tracking-widest bg-[#E0E7FF]/70 px-3 py-1 rounded-full border border-[#C7D2FE]">
              Industry Solutions
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#172554] tracking-tight mt-3">
              Built for Counter-Driven Walk-In Businesses
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Smarter queue management across every industry.
            </p>

            {/* Clean Segmented Switch */}
            <div className="mt-6 inline-flex items-center p-1 bg-slate-100 border border-slate-200 rounded-xl">
              <button
                type="button"
                onClick={() => setGlobalView('before')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  isBefore
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Without Qnext
              </button>
              <button
                type="button"
                onClick={() => setGlobalView('after')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  !isBefore
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                With Qnext
              </button>
            </div>
          </div>

          {/* Interactive 2-Column Industry Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
            {/* Left: 4 Clickable Industry Selector Cards */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {INDUSTRY_BLUEPRINTS.map((item) => {
                const Icon = item.icon;
                const isSelected = item.id === activeIndustry;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndustry(item.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/60 border-blue-500 shadow-sm shadow-blue-500/10'
                        : 'bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-sm text-slate-950 truncate">
                          {item.title}
                        </h3>
                        <p className="text-xs font-medium text-slate-500 truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 transition ${
                        isSelected ? 'text-blue-600 translate-x-0.5' : 'text-slate-400'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Right: Selected Industry Showcase Card */}
            <div className="lg:col-span-7 bg-gradient-to-br from-slate-50 via-white to-blue-50/40 rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12">
              <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${selectedIndustry.iconBg}`}
                    >
                      <SelectedIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight">
                        {selectedIndustry.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {selectedIndustry.summary}
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-3 mt-5 pt-5 border-t border-slate-100">
                    {activePoints.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                      >
                        {isBefore ? (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        )}
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7">
                  <Link
                    href={`/q/${demoSlug}`}
                    className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-[#2563EB] to-[#4F46E5] hover:opacity-95 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-indigo-500/25 transition active:scale-[0.98]"
                  >
                    <span>Try Live Demo</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="hidden sm:block sm:col-span-5 relative sm:min-h-full">
                <img
                  src={
                    isBefore
                      ? 'https://unsplash.com/photos/rIt3Q7CGPtQ/download?w=800'
                      : '/login-counter.jpg'
                  }
                  alt={isBefore ? 'Crowded waiting line without Qnext' : 'Clean counter with Qnext QR standee'}
                  className={`w-full h-full object-cover transition duration-300 ${
                    isBefore ? 'grayscale-[25%]' : ''
                  }`}
                />
                <div className="hidden sm:block absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white/80 to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Free Early Access Pricing Section */}
      <section id="pricing" className="py-20 bg-[#F0F4FF]/60 border-t border-[#E0E7FF]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold text-[#4F46E5] uppercase tracking-widest">
              Early Access Launch
            </p>
            <h2 className="text-3xl sm:text-4xl font-black text-[#172554] tracking-tight mt-2">
              100% Free Unlimited Access
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2">
              No credit card required — set up your QR standee in 2 minutes.
            </p>
          </div>

          <div className="max-w-xl mx-auto bg-white rounded-3xl border-2 border-blue-600/90 p-7 sm:p-9 shadow-xl shadow-blue-500/10">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 sm:px-3 py-1 rounded-full whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                Free Early Access
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-blue-600 whitespace-nowrap">
                Unlimited Tokens
              </span>
            </div>

            <div className="mt-5 pb-5 border-b border-slate-100 flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-5xl font-black text-slate-950">
                ₹0
              </span>
              <span className="text-sm font-semibold text-slate-400">
                / Unlimited customers
              </span>
            </div>

            <ul className="mt-6 space-y-3">
              {[
                'Unlimited customer tokens & walk-in entries',
                'Custom printable QR standee poster (Classic & Dark)',
                'Live customer queue & real-time token status page',
                '1-click WhatsApp turn alerts',
                'Zero setup fee, zero hardware required',
              ].map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600"
                >
                  <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/signup"
              className="mt-8 w-full py-3.5 px-5 bg-gradient-to-r from-[#2563EB] to-[#4F46E5] hover:opacity-95 text-white font-bold text-sm rounded-xl shadow-md shadow-indigo-500/25 flex items-center justify-center gap-2 transition active:scale-[0.99]"
            >
              <span>Get Free QR Kit Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Official shadcn Accordion FAQ Section */}
      <section id="faq" className="py-20 bg-white border-t border-[#E0E7FF]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center mb-10 sm:mb-12">
            <span className="text-xs font-extrabold text-[#2563EB] uppercase tracking-widest bg-[#E0E7FF]/70 px-3 py-1 rounded-full border border-[#C7D2FE]">
              Got Questions?
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#172554] tracking-tight mt-3">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-[#172554]/70 mt-2">
              Everything you need to know about setting up Qnext at your counter.
            </p>
          </div>

          {/* Individual Styled FAQ Cards */}
          <Accordion type="single" collapsible defaultValue="item-1" className="w-full space-y-3">
            {FAQS.map((faq, idx) => (
              <AccordionItem
                key={faq.id}
                value={faq.id}
                className="bg-[#F0F4FF]/50 border border-[#E0E7FF] rounded-2xl px-5 sm:px-6 data-[state=open]:bg-white data-[state=open]:border-[#C7D2FE] data-[state=open]:shadow-sm transition-all"
              >
                <AccordionTrigger className="text-left font-extrabold text-sm sm:text-base text-[#172554] hover:text-[#2563EB] hover:no-underline py-4">
                  <span className="flex items-center gap-3 pr-2">
                    <span className="font-mono text-xs font-black text-[#2563EB] shrink-0">
                      0{idx + 1}
                    </span>
                    <span>{faq.q}</span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-xs sm:text-sm text-[#172554]/75 leading-relaxed pb-4 pl-7">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* Final CTA Banner */}
          <div className="mt-10 p-6 sm:p-8 bg-gradient-to-r from-[#F0F4FF] via-white to-[#E0E7FF]/60 border border-[#C7D2FE] rounded-3xl shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-black text-base sm:text-lg text-[#172554]">
                Ready to digitize your front counter?
              </h3>
              <p className="text-xs sm:text-sm text-[#172554]/70 mt-0.5">
                Start with ₹0 upfront cost. Instant QR standee download.
              </p>
            </div>
            <Link
              href="/signup"
              className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-[#2563EB] to-[#4F46E5] hover:opacity-95 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-indigo-500/20 transition active:scale-[0.98] text-center shrink-0 whitespace-nowrap"
            >
              Get Free QR Kit →
            </Link>
          </div>

        </div>
      </section>

      {/* 8. Trustworthy Dark Navy Footer */}
      <footer className="bg-[#172554] text-slate-300 pt-14 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            {/* Brand & Trust */}
            <div className="lg:col-span-5 space-y-4">
              <Link href="/" className="inline-flex items-center">
                <span className="text-2xl font-black tracking-tight text-white">
                  Q<span className="text-sky-400">next</span>
                </span>
              </Link>
              <p className="text-xs sm:text-sm text-slate-300/85 max-w-sm leading-relaxed">
                Smart QR virtual queue management for Indian salons, clinics, cafes, and service counters. Zero app download required.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white/10 text-white px-2.5 py-1 rounded-full border border-white/15">
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                  Row-Level Security
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white/10 text-white px-2.5 py-1 rounded-full border border-white/15">
                  <QrCode className="w-3.5 h-3.5 text-sky-400" />
                  HTTPS Encrypted
                </span>
              </div>
            </div>

            {/* Product */}
            <div className="lg:col-span-2 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-white">
                Product
              </p>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/q/demo-salon" className="hover:text-white transition">
                    Live Customer Demo
                  </Link>
                </li>
                <li>
                  <Link href="/signup" className="hover:text-white transition">
                    Get Free QR Kit
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white transition">
                    Staff Portal
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company & Trust */}
            <div className="lg:col-span-3 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-white">
                Trust &amp; Legal
              </p>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/about" className="hover:text-white transition">
                    About Qnext
                  </Link>
                </li>
                <li>
                  <Link href="/security" className="hover:text-white transition">
                    Security &amp; Data Safety
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white transition">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div className="lg:col-span-2 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-white">
                Support
              </p>
              <ul className="space-y-2 text-xs">
                <li>
                  <a
                    href="mailto:qnext055@gmail.com"
                    className="hover:text-white transition break-all"
                  >
                    Email Support
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white transition">
                    Help &amp; FAQ
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>&copy; {new Date().getFullYear()} Qnext Technologies. Built for modern Indian counters.</p>
            <span className="inline-flex items-center gap-2 text-emerald-300 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              All Systems Operational
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
