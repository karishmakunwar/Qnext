'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { requireOwnerSession } from '@/lib/auth';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  Printer,
  ExternalLink,
  CheckCircle2,
  Share2,
  Check,
  Palette,
  Eye,
  Sparkles,
  Lightbulb,
  QrCode,
} from 'lucide-react';
import { toast } from 'sonner';

export default function QRPosterPage() {
  const router = useRouter();
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [origin, setOrigin] = useState('');
  const [isWelcome, setIsWelcome] = useState(false);
  const [posterTheme, setPosterTheme] = useState('classic'); // 'classic' | 'dark'
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
      const params = new URLSearchParams(window.location.search);
      setIsWelcome(params.get('welcome') === '1');
    }

    let active = true;

    async function loadBiz() {
      const { business: ownerBiz, redirected } = await requireOwnerSession(router, {
        requireBusiness: true,
      });

      if (!redirected && active) {
        setBusiness(ownerBiz);
        setLoading(false);
      }
    }

    loadBiz();
    return () => {
      active = false;
    };
  }, [router]);

  const handlePrint = () => {
    window.print();
  };

  const queuePath = `/q/${business?.slug}`;
  const queueUrl = `${origin}${queuePath}`;

  const handleShareLink = async () => {
    if (!queueUrl) return;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${business?.name || 'Qnext'} — Join Queue`,
          text: `Join the live queue at ${business?.name || 'our counter'}:`,
          url: queueUrl,
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(queueUrl);
      setCopied(true);
      toast.success('Queue link copied to share!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not share link');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const isDark = posterTheme === 'dark';

  return (
    <div className="min-h-screen bg-slate-100 pt-4 pb-24 sm:pt-6 lg:pb-6 px-3 sm:px-6 lg:px-8 print:bg-white print:p-0">
      <div className="max-w-7xl mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-200/60 p-4 sm:p-6 lg:p-7 print:bg-transparent print:border-none print:shadow-none print:p-0">
        {/* Top Header Bar (Hidden in print) */}
        <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100 print:hidden">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 bg-slate-50 hover:bg-slate-100 px-3 sm:px-3.5 py-2 rounded-xl border border-slate-200 transition whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="sm:hidden">Back</span>
            <span className="hidden sm:inline">Back to Dashboard</span>
          </Link>

          <span className="text-xs sm:text-sm font-extrabold text-slate-900 tracking-tight truncate">
            QR Standee Studio
          </span>
        </div>

        {/* 2-Column Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
          {/* Left Column: Controls, Poster Style & Tips (Hidden in print; below poster on mobile) */}
          <div className="order-2 lg:order-1 lg:col-span-5 space-y-4 print:hidden">
            {/* Welcome Banner (Desktop only after onboarding) */}
            {isWelcome && (
              <div className="hidden lg:flex bg-gradient-to-r from-emerald-50 via-emerald-50/80 to-teal-50/60 border border-emerald-200/90 rounded-2xl p-4 items-center gap-3.5 shadow-2xs">
                <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs shadow-emerald-500/25">
                  <Check className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div className="text-xs">
                  <p className="font-extrabold text-slate-900 text-sm">Your QR Queue is Ready!</p>
                  <p className="text-emerald-800/80 mt-0.5 leading-relaxed">
                    Print or save your QR standee to share with customers.
                  </p>
                </div>
              </div>
            )}

            {/* Actions Card (Desktop only; mobile uses sticky bottom bar) */}
            <div className="hidden lg:block bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Actions</span>
              </div>

              <button
                type="button"
                onClick={handlePrint}
                className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 transition active:scale-[0.99] cursor-pointer"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span>Print / Save PDF</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleShareLink}
                  className="py-2.5 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap shadow-2xs"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="text-emerald-700">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="sm:hidden">Share</span>
                      <span className="hidden sm:inline">Share Queue</span>
                    </>
                  )}
                </button>

                <Link
                  href={queuePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition whitespace-nowrap shadow-2xs"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="sm:hidden">Test Link</span>
                  <span className="hidden sm:inline">Test Customer Link</span>
                </Link>
              </div>
            </div>

            {/* Poster Style Card */}
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                <Palette className="w-3.5 h-3.5 text-blue-600" />
                <span>Poster Style</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPosterTheme('classic')}
                  className={`relative p-3.5 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center gap-2.5 ${
                    !isDark
                      ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/15'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  {!isDark && (
                    <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                  <div className="w-11 h-12 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col items-center justify-center gap-1">
                    <div className="w-4 h-1 rounded-full bg-blue-600" />
                    <QrCode className="w-5 h-5 text-slate-700" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">Classic Blue</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPosterTheme('dark')}
                  className={`relative p-3.5 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center gap-2.5 ${
                    isDark
                      ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/15'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  {isDark && (
                    <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                  <div className="w-11 h-12 rounded-xl bg-slate-900 border border-slate-800 shadow-xs flex flex-col items-center justify-center gap-1">
                    <div className="w-4 h-1 rounded-full bg-sky-400" />
                    <QrCode className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">Minimal Dark</span>
                </button>
              </div>
            </div>

            {/* Counter Setup Tips Card (Always open) */}
            <div className="bg-gradient-to-br from-white via-white to-blue-50/70 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                <Lightbulb className="w-3.5 h-3.5 text-blue-600" />
                <span>Counter Setup Tips</span>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-600">
                {[
                  'Place the standee at your reception counter',
                  'Keep it visible for easy scanning',
                  'Ensure good lighting for quick QR scans',
                ].map((tip) => (
                  <li key={tip} className="flex items-center gap-2.5">
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                    <span className="font-medium">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Live Printable Poster Preview (On top on mobile) */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="bg-transparent border-0 shadow-none sm:bg-white sm:border sm:border-slate-200/90 sm:rounded-3xl sm:shadow-xs overflow-hidden print:bg-transparent print:border-none print:shadow-none">
              {/* Crisp White Preview Navbar (Hidden on mobile & print to avoid nested cards) */}
              <div className="hidden sm:flex px-5 py-3.5 bg-white border-b border-slate-100 items-center justify-between gap-2 print:hidden">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-800 whitespace-nowrap">
                  <Eye className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>Live Printable Poster Preview</span>
                </div>
                <span className="text-[11px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full whitespace-nowrap">
                  A4 Print Ready
                </span>
              </div>

              {/* Preview Stage */}
              <div className="p-0 sm:p-7 sm:bg-gradient-to-br sm:from-slate-50 sm:via-blue-50/35 sm:to-slate-100/80 print:bg-transparent print:p-0">

              {/* Printable A4 Standee Poster Card (Sharp crisp corners like real print) */}
              <div
                style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
                className={`relative overflow-hidden w-full max-w-[400px] mx-auto rounded-2xl sm:rounded-xl px-6 py-6 sm:px-7 sm:py-7 shadow-lg sm:shadow-xl text-center flex flex-col items-center justify-between transition-colors print:max-w-[680px] print:w-full print:min-h-[calc(100vh-4rem)] print:my-8 print:rounded-3xl print:shadow-none print:justify-center print:gap-10 print:p-14 ${
                  isDark
                    ? 'bg-slate-950 text-white border border-slate-800 print:border-2 print:border-slate-800'
                    : 'bg-white text-slate-950 border border-slate-200/90 print:border-2 print:border-slate-300'
                }`}
              >
                {/* Subtle Corner Accents (hidden in print for crisp PDF output) */}
                <div
                  className={`pointer-events-none absolute -top-10 -left-10 w-28 h-28 rounded-full blur-xl opacity-40 print:hidden ${
                    isDark ? 'bg-sky-500/30' : 'bg-blue-400/30'
                  }`}
                />
                <div
                  className={`pointer-events-none absolute -bottom-10 -right-10 w-28 h-28 rounded-full blur-xl opacity-40 ${
                    isDark ? 'bg-blue-600/30' : 'bg-blue-500/30'
                  }`}
                />

                {/* Poster Header */}
                <div className="relative z-10 w-full">
                  {isDark ? (
                    <p className="text-xl font-black tracking-tight text-white mb-2">
                      Q<span className="text-sky-400">next</span>
                    </p>
                  ) : (
                    <img
                      src="/qnext.jpeg"
                      alt="Qnext"
                      className="h-8 w-auto object-contain mix-blend-multiply mx-auto mb-2.5 select-none"
                    />
                  )}
                  <h2
                    className={`text-2xl print:text-4xl font-black tracking-tight ${
                      isDark ? 'text-white' : 'text-slate-950'
                    }`}
                  >
                    {business?.name}
                  </h2>
                  <div className="flex items-center justify-center gap-2.5 mt-1.5">
                    <span className={`h-px w-6 ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`} />
                    <p
                      className={`text-[11px] print:text-sm font-bold uppercase tracking-widest ${
                        isDark ? 'text-sky-400' : 'text-blue-600'
                      }`}
                    >
                      Smart Virtual Queue
                    </p>
                    <span className={`h-px w-6 ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`} />
                  </div>
                </div>

                {/* Crisp Square QR Code Box */}
                <div className="relative z-10 my-5 print:my-14 flex flex-col items-center">
                  <div
                    className={`p-3 print:p-5 print:scale-150 rounded-lg border border-dashed ${
                      isDark
                        ? 'bg-white border-slate-600'
                        : 'bg-white border-slate-300 shadow-xs'
                    }`}
                  >
                    <QRCodeSVG
                      value={queueUrl}
                      size={185}
                      level="H"
                      includeMargin={false}
                    />
                  </div>

                  <div className="mt-3.5 print:mt-14">
                    <p
                      className={`text-sm sm:text-base print:text-2xl font-extrabold ${
                        isDark ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      Scan to Join Our Queue
                    </p>
                  </div>
                </div>

                {/* 3 Step Instruction Banner */}
                <div
                  className={`relative z-10 w-full grid grid-cols-3 gap-1.5 py-2.5 px-2 rounded-full border text-center ${
                    isDark
                      ? 'bg-slate-900 border-slate-800'
                      : 'bg-blue-50/90 border-blue-100'
                  }`}
                >
                  <div>
                    <p
                      className={`text-[9px] font-black uppercase ${
                        isDark ? 'text-sky-400' : 'text-blue-600'
                      }`}
                    >
                      Step 1
                    </p>
                    <p
                      className={`text-[10px] sm:text-[11px] font-bold whitespace-nowrap ${
                        isDark ? 'text-slate-200' : 'text-slate-800'
                      }`}
                    >
                      Scan QR
                    </p>
                  </div>
                  <div
                    className={`border-x ${
                      isDark ? 'border-slate-800' : 'border-blue-200'
                    }`}
                  >
                    <p
                      className={`text-[9px] font-black uppercase ${
                        isDark ? 'text-sky-400' : 'text-blue-600'
                      }`}
                    >
                      Step 2
                    </p>
                    <p
                      className={`text-[10px] sm:text-[11px] font-bold whitespace-nowrap ${
                        isDark ? 'text-slate-200' : 'text-slate-800'
                      }`}
                    >
                      Get Token
                    </p>
                  </div>
                  <div>
                    <p
                      className={`text-[9px] font-black uppercase ${
                        isDark ? 'text-sky-400' : 'text-blue-600'
                      }`}
                    >
                      Step 3
                    </p>
                    <p
                      className={`text-[10px] sm:text-[11px] font-bold whitespace-nowrap ${
                        isDark ? 'text-slate-200' : 'text-slate-800'
                      }`}
                    >
                      Relax &amp; Wait
                    </p>
                  </div>
                </div>

                {/* Footer info */}
                <div className="relative z-10 mt-4 text-center">
                  <p className="text-[10px] text-slate-400 font-medium">
                    Powered by Qnext • No app required
                  </p>
                </div>
              </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar (Hidden on desktop and print) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-4 py-3 flex items-center gap-2.5 shadow-lg print:hidden">
        <button
          type="button"
          onClick={handleShareLink}
          className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-emerald-700">Copied!</span>
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4 shrink-0" />
              <span>Share</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handlePrint}
          className="flex-[1.3] py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer whitespace-nowrap"
        >
          <Printer className="w-4 h-4 shrink-0" />
          <span>Print / PDF</span>
        </button>
      </div>
    </div>
  );
}
