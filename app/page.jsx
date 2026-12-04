'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, ArrowLeftRight, Check, Users, Clock, ShieldCheck,
  Sparkles, Smartphone, Laptop, QrCode, Building2,
  Scissors, Stethoscope, Utensils, Wrench, ChevronRight,
  TrendingUp, MessageSquare, CheckCircle2, XCircle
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
    a: 'Zero upfront cost. You can run the entire system on any existing phone, tablet, or laptop browser using our generous free tier without buying dedicated token dispensers.'
  }
];

const INDUSTRY_BLUEPRINTS = [
  {
    id: 'salon',
    title: 'Salons & Spas',
    subtitle: 'Styling & Grooming',
    icon: Scissors,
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
    icon: Stethoscope,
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
    icon: Utensils,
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
    icon: Wrench,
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
  const [cardModes, setCardModes] = useState({
    salon: 'after',
    clinic: 'after',
    cafe: 'after',
    service: 'after',
  });
  const [annualBilling, setAnnualBilling] = useState(false);

  const handleGlobalModeChange = (mode) => {
    setGlobalView(mode);
    setCardModes({
      salon: mode,
      clinic: mode,
      cafe: mode,
      service: mode,
    });
  };

  const toggleSingleCard = (id) => {
    setCardModes((prev) => ({
      ...prev,
      [id]: prev[id] === 'after' ? 'before' : 'after',
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-blue-600 selection:text-white">

      {/* 1. Global Sticky Navbar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          {/* Brand Wordmark */}
          <Link href="/" className="flex items-center">
            <img
              src="/qnext.jpeg"
              alt="Qnext"
              className="h-10 sm:h-11 w-auto object-contain mix-blend-multiply select-none"
            />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-600">
            <a href="#two-sided" className="hover:text-blue-600 transition">Two-Sided Sync</a>
            <a href="#how-it-works" className="hover:text-blue-600 transition">How It Works</a>
            <a href="#industries" className="hover:text-blue-600 transition">Industry Solutions</a>
            <a href="#pricing" className="hover:text-blue-600 transition">Pricing</a>
            <a href="#faq" className="hover:text-blue-600 transition">FAQ</a>
          </nav>

          {/* Dual Action Buttons */}
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-xs font-semibold text-slate-700 hover:text-slate-950 px-3 py-2 rounded-lg transition"
            >
              Staff Portal
            </Link>
            <Link
              href="/signup"
              className="text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl shadow-xs shadow-blue-500/20 transition active:scale-[0.98] flex items-center gap-1.5"
            >
              <span>Get Free QR Kit</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">

            {/* Left Column: The Pitch */}
            <div className="lg:col-span-6 space-y-6">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-950 tracking-tight leading-[1.12]">
                Replace Waiting Lines with <span className="text-blue-600">Smart QR Tokens</span>.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
                Eliminate physical crowding at your front counter. Walk-in customers scan a counter QR, receive live WhatsApp turn updates, while staff advances the queue in 1-click.
              </p>

              {/* Interactive Demo Generator Bar */}
              <div className="pt-2">
                <div className="p-2 sm:p-2.5 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl">
                  <div className="flex-1 px-3 py-1 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={demoSlug}
                      onChange={(e) => setDemoSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                      placeholder="Enter business handle (e.g. royal-salon)"
                      className="w-full text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                  <Link
                    href={`/q/${demoSlug || 'demo-salon'}`}
                    className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold rounded-xl transition text-center flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <span>Test Customer View</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-blue-600" /> Free Printable Standee
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-blue-600" /> Zero Upfront Cost
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-blue-600" /> 2-Minute Setup
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Clean Hero Image */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-xl">
                <img
                  src="/Modern Salon QR Queue Experience.png"
                  alt="Modern Counter QR Queue Experience"
                  className="w-full h-auto object-cover rounded-3xl"
                />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. The Complete Two-Sided System */}
      <section id="two-sided" className="py-20 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              Realtime Synchronization
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mt-3">
              The Complete Two-Sided System — In Perfect Sync
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              Customers follow their turn live from their mobile browser without downloading apps, while staff calls, completes, or skips tokens in 1-click.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

            {/* Side A: Customer Mobile Experience */}
            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
              <div className="flex items-center gap-2 pb-4 border-b border-slate-200">
                <Smartphone className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-base text-slate-900">Customer Mobile Experience</h3>
              </div>

              {/* Customer Pass Image */}
              <div className="mt-5 rounded-2xl overflow-hidden border border-slate-200/80 bg-white shadow-xs">
                <img
                  src="/customer-mobile-pass.png"
                  alt="Customer conveniently checking live token pass on smartphone"
                  className="w-full h-72 sm:h-80 object-cover"
                />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs font-semibold text-slate-600">
                <div className="bg-white p-2.5 rounded-xl border border-slate-200">Zero App Install</div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200">Live Number Sync</div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200">WhatsApp Alert</div>
              </div>
            </div>

            {/* Side B: Staff Reception Console */}
            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
              <div className="flex items-center gap-2 pb-4 border-b border-slate-200">
                <Laptop className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-base text-slate-900">Staff Control Counter</h3>
              </div>

              {/* Real Clean Receptionist Front Counter Image */}
              <div className="mt-5 rounded-2xl overflow-hidden border border-slate-200/80 bg-white shadow-xs">
                <img
                  src="https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1000&q=80"
                  alt="Front desk receptionist managing live queue dashboard on counter"
                  className="w-full h-72 sm:h-80 object-cover"
                />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs font-semibold text-slate-600">
                <div className="bg-white p-2.5 rounded-xl border border-slate-200">1-Click Calling</div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200">Add Walk-Ins</div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200">Audio Chimes</div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Up & Running in 2 Minutes */}
      <section id="how-it-works" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-extrabold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              Simple 3-Step Flow
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mt-3">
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
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              Vertical Blueprints
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mt-3">
              Built for Counter-Driven Walk-In Businesses
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Switch between modes below to compare everyday counter pain points with Qnext.
            </p>

            {/* Clean Segmented Switch */}
            <div className="mt-6 inline-flex items-center p-1 bg-slate-100 border border-slate-200 rounded-xl">
              <button
                type="button"
                onClick={() => handleGlobalModeChange('before')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${globalView === 'before'
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                  }`}
              >
                Without Qnext
              </button>
              <button
                type="button"
                onClick={() => handleGlobalModeChange('after')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${globalView === 'after'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                  }`}
              >
                With Qnext
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {INDUSTRY_BLUEPRINTS.map((item) => {
              const Icon = item.icon;
              const isBefore = cardModes[item.id] === 'before';
              const points = isBefore ? item.before : item.after;

              return (
                <div
                  key={item.id}
                  className={`p-6 rounded-2xl border transition-all flex flex-col justify-between ${isBefore
                      ? 'bg-slate-50 border-slate-200'
                      : 'bg-gradient-to-b from-blue-50/60 to-white border-blue-200/80 hover:border-blue-400 shadow-sm shadow-blue-500/5'
                    }`}
                >
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition ${isBefore
                            ? 'bg-slate-200/80 text-slate-600'
                            : 'bg-blue-600 text-white shadow-sm shadow-blue-500/25'
                          }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-950 leading-tight">{item.title}</h3>
                        <p
                          className={`text-[11px] font-semibold mt-0.5 ${isBefore ? 'text-slate-400' : 'text-blue-600'
                            }`}
                        >
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <ul
                      className={`space-y-2.5 pt-3 border-t ${isBefore ? 'border-slate-200/70' : 'border-blue-100'
                        }`}
                    >
                      {points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
                          {isBefore ? (
                            <XCircle className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                          )}
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Unmistakable Clickable Button */}
                  <button
                    type="button"
                    onClick={() => toggleSingleCard(item.id)}
                    className={`mt-6 w-full py-2.5 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer ${isBefore
                        ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600 shadow-xs'
                        : 'bg-blue-50/80 hover:bg-blue-600 text-blue-700 hover:text-white border-blue-200'
                      }`}
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span>{isBefore ? 'View Qnext Fix' : 'Compare Before'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Minimal Premium Pricing Section */}
      <section id="pricing" className="py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold text-blue-600 uppercase tracking-widest">
              Simple Pricing
            </p>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mt-2">
              Start free, upgrade as your counter grows
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2">
              No credit card required. Set up your QR standee in 2 minutes.
            </p>

            {/* Billing Cycle Toggle */}
            <div className="inline-flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-xl mt-6 shadow-xs">
              <button
                type="button"
                onClick={() => setAnnualBilling(false)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${!annualBilling
                    ? 'bg-slate-950 text-white'
                    : 'text-slate-600 hover:text-slate-950'
                  }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnualBilling(true)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${annualBilling
                    ? 'bg-slate-950 text-white'
                    : 'text-slate-600 hover:text-slate-950'
                  }`}
              >
                Annual <span className="text-blue-500 font-bold ml-1">Save 25%</span>
              </button>
            </div>
          </div>

          {/* Two-Tier Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto items-stretch">
            {/* Tier 1: Starter (Free Forever) */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-7 sm:p-8 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-slate-950">Starter</h3>
                  <span className="text-xs font-semibold text-emerald-700">Live Now</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  For single-counter salons, clinics, cafes &amp; local shops
                </p>

                <div className="mt-6 pb-6 border-b border-slate-100 flex items-baseline gap-1.5">
                  <span className="font-mono tabular-nums text-4xl font-black text-slate-950">
                    ₹0
                  </span>
                  <span className="text-xs font-semibold text-slate-400">/ forever</span>
                </div>

                <ul className="mt-6 space-y-3">
                  {[
                    '1 Active Counter (Station #1)',
                    'Custom Printable QR Standee Poster',
                    'Live Customer Queue & Token Status Page',
                    'Manual Walk-in Entry & Printable Slips',
                    '1-Click WhatsApp Turn Alerts',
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
              </div>

              <Link
                href="/signup"
                className="mt-8 w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-xs shadow-blue-500/20 flex items-center justify-center gap-2 transition active:scale-[0.99]"
              >
                <span>Start Free Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Tier 2: Pro (Growth) */}
            <div className="bg-white rounded-3xl border-2 border-blue-600/90 p-7 sm:p-8 shadow-lg shadow-blue-500/5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-slate-950">Pro</h3>
                  <span className="text-xs font-bold text-blue-600">Early Access</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  For multi-counter clinics, labs &amp; high-volume desks
                </p>

                <div className="mt-6 pb-6 border-b border-slate-100 flex items-baseline gap-1.5">
                  <span className="font-mono tabular-nums text-4xl font-black text-slate-950">
                    ₹{annualBilling ? '299' : '399'}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    / month {annualBilling ? '(billed yearly)' : ''}
                  </span>
                </div>

                <ul className="mt-6 space-y-3">
                  {[
                    'Everything in Starter, plus:',
                    'Multiple Counters & Staff Logins',
                    'Automated WhatsApp Business API Alerts',
                    'Custom Shop Logo on QR & Token Pass',
                    'Daily Queue Analytics & Peak-Hour Reports',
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
              </div>

              <Link
                href="/signup"
                className="mt-8 w-full py-3 px-4 bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.99]"
              >
                <span>Start Free &amp; Lock Early Access</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Official shadcn Accordion FAQ Section */}
      <section id="faq" className="py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center mb-12">
            <span className="text-xs font-extrabold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              Got Questions?
            </span>
            <h2 className="text-3xl font-black text-slate-950 tracking-tight mt-3">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Everything you need to know about setting up Qnext at your counter.
            </p>
          </div>

          {/* Official Radix/shadcn Accordion */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs">
            <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
              {FAQS.map((faq) => (
                <AccordionItem key={faq.id} value={faq.id}>
                  <AccordionTrigger className="text-left font-extrabold text-slate-900 hover:text-blue-600">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent>
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* Final CTA Banner */}
          <div className="mt-12 p-8 bg-white border border-slate-200 rounded-3xl shadow-xs text-center flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-left">
              <h3 className="font-extrabold text-base text-slate-900">Ready to digitize your front counter?</h3>
              <p className="text-xs text-slate-500 mt-0.5">Start with ₹0 upfront cost. Instant QR standee download.</p>
            </div>
            <Link
              href="/signup"
              className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-blue-500/20 transition active:scale-[0.98] text-center shrink-0"
            >
              Get Free QR Kit →
            </Link>
          </div>

        </div>
      </section>

      {/* 8. Minimal Clean Footer */}
      <footer className="bg-slate-50 border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link href="/" className="flex items-center">
            <img
              src="/qnext.jpeg"
              alt="Qnext"
              className="h-9 w-auto object-contain mix-blend-multiply select-none"
            />
          </Link>
          <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
            <Link href="/privacy" className="hover:text-slate-700 transition">
              Privacy Policy
            </Link>
            <span>•</span>
            <p>&copy; {new Date().getFullYear()} Qnext. Built for modern Indian counter businesses.</p>
          </div>
        </div>
      </footer>

    </div>
  );
}
