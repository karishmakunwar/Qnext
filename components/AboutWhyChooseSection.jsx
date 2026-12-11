'use client';

import { useState } from 'react';
import {
  QrCode,
  Eye,
  Users,
  SlidersHorizontal,
  Smile,
  Zap,
  CheckCircle2,
  Bell,
} from 'lucide-react';

const FEATURES = [
  {
    num: '01',
    id: 'qr-join',
    audience: 'customers',
    audienceLabel: 'For Customers',
    icon: QrCode,
    title: 'QR-based queue joining',
    desc: 'Customers join in seconds from their phone browser with zero app downloads required.',
    image: '/qr-standee-studio.jpg',
    highlight: '0 apps to install • 3-second scan-to-join',
  },
  {
    num: '02',
    id: 'realtime',
    audience: 'customers',
    audienceLabel: 'For Customers',
    icon: Eye,
    title: 'Real-time queue visibility',
    desc: 'Live token updates and wait time tracking keep customers informed on the go.',
    image: '/customer-mobile-pass.png',
    highlight: 'Real-time browser countdown',
  },
  {
    num: '03',
    id: 'less-crowding',
    audience: 'customers',
    audienceLabel: 'For Customers',
    icon: Users,
    title: 'Less physical crowding',
    desc: 'Free up reception space during busy hours as customers wait comfortably elsewhere.',
    image: '/image1.jpeg',
    highlight: 'Calm, spacious reception desk',
  },
  {
    num: '04',
    id: 'easy-manage',
    audience: 'staff',
    audienceLabel: 'For Staff',
    icon: SlidersHorizontal,
    title: 'Easy queue management',
    desc: 'Call next, complete, skip, or add walk-ins from a simple, one-tap dashboard.',
    image: '/staff-reception-console.png',
    highlight: 'Zero paper registers needed',
  },
  {
    num: '05',
    id: 'experience',
    audience: 'customers',
    audienceLabel: 'For Customers',
    icon: Smile,
    title: 'Better customer experience',
    desc: 'Clear, predictable wait times build instant trust and cut down on walk-aways.',
    image: '/tokenimage.jpeg',
    highlight: 'Happier walk-in customers',
  },
  {
    num: '06',
    id: 'setup',
    audience: 'staff',
    audienceLabel: 'For Staff',
    icon: Zap,
    title: 'Simple & convenient setup',
    desc: 'Generate your printable QR poster and go live in less than two minutes.',
    image: '/allbusiness.jpeg',
    highlight: '2-minute self-serve setup',
  },
];

export default function AboutWhyChooseSection() {
  const [filter, setFilter] = useState('all'); // 'all' | 'customers' | 'staff'
  const [activeId, setActiveId] = useState('qr-join');

  const visibleFeatures = FEATURES.filter(
    (f) => filter === 'all' || f.audience === filter
  );

  const activeFeature =
    visibleFeatures.find((f) => f.id === activeId) || visibleFeatures[0];
  const ActiveIcon = activeFeature.icon;

  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading + Filter Pills */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#2563EB]">
            Why Choose Qnext
          </p>
          <h2 className="text-2xl sm:text-4xl font-black text-[#172554] tracking-tight mt-2">
            Designed for{' '}
            <span className="text-[#2563EB]">speed, clarity, and calm</span>
          </h2>

          <div className="mt-6 inline-flex items-center p-1 bg-[#F0F4FF] border border-[#E0E7FF] rounded-full">
            {[
              { id: 'all', label: 'All' },
              { id: 'customers', label: 'For Customers' },
              { id: 'staff', label: 'For Staff' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'text-[#172554]/65 hover:text-[#172554]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop & Tablet: Numbered List (Left) + Interactive Preview (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Numbered 01-06 List */}
          <div className="lg:col-span-6 space-y-2">
            {visibleFeatures.map((item) => {
              const Icon = item.icon;
              const isSelected = item.id === activeFeature.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                    isSelected
                      ? 'bg-white border-[#C7D2FE] border-l-4 border-l-[#2563EB] shadow-md shadow-indigo-950/5'
                      : 'bg-transparent border-transparent hover:bg-[#F0F4FF]/60 hover:border-[#E0E7FF]'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-extrabold pt-0.5 shrink-0 ${
                      isSelected ? 'text-[#2563EB]' : 'text-slate-400'
                    }`}
                  >
                    {item.num}
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-[#172554] truncate">
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-2 shrink-0">
                        {isSelected && (
                          <span className="hidden sm:inline-block text-[10px] font-bold text-[#2563EB] bg-[#F0F4FF] px-2 py-0.5 rounded-full border border-[#E0E7FF]">
                            {item.audienceLabel}
                          </span>
                        )}
                        <Icon
                          className={`w-4 h-4 ${
                            isSelected ? 'text-[#2563EB]' : 'text-slate-400'
                          }`}
                        />
                      </div>
                    </div>
                    <p className="text-xs text-[#172554]/70 mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Clean Simple Image Preview (Hidden on mobile) */}
          <div className="hidden lg:block lg:col-span-6">
            <div className="rounded-xl overflow-hidden border border-[#E0E7FF] shadow-sm bg-white">
              <img
                src={activeFeature.image}
                alt={activeFeature.title}
                className="w-full h-80 object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
