'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { requireOwnerSession } from '@/lib/auth';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, Printer, ExternalLink, CheckCircle2 } from 'lucide-react';

export default function QRPosterPage() {
  const router = useRouter();
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [origin, setOrigin] = useState('');
  const [isWelcome, setIsWelcome] = useState(false);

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const queuePath = `/q/${business?.slug}`;
  const queueUrl = `${origin}${queuePath}`;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center py-6 sm:py-10 px-4">
      {/* Welcome Banner after Onboarding (Hidden in print) */}
      {isWelcome && (
        <div className="w-full max-w-md mb-5 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3 print:hidden">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-extrabold text-emerald-950">Your QR Queue is Ready!</p>
            <p className="text-emerald-700 mt-0.5 leading-relaxed">
              Print this poster for your counter or open your Staff Dashboard to start calling tokens.
            </p>
          </div>
        </div>
      )}

      {/* Top Bar (Hidden in print) */}
      <div className="w-full max-w-md flex items-center justify-between gap-2 mb-6 print:hidden">
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-xs transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Dashboard</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href={queuePath}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-950 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-xs transition"
          >
            <span>Test Link</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/20 transition active:scale-[0.98] cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Poster Card */}
      <div className="w-full max-w-md bg-white border-2 border-slate-200 rounded-3xl p-8 sm:p-10 shadow-xl text-center flex flex-col items-center justify-between print:border-none print:shadow-none print:p-4">
        {/* Poster Header */}
        <div>
          <img
            src="/qnext.jpeg"
            alt="Qnext"
            className="h-9 w-auto object-contain mix-blend-multiply mx-auto mb-3 select-none"
          />
          <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
            {business?.name}
          </h2>
          <p className="text-xs sm:text-sm font-bold text-blue-600 uppercase tracking-widest mt-1">
            Smart Virtual Queue
          </p>
        </div>

        {/* QR Code Centerpiece */}
        <div className="my-8 p-6 bg-slate-50 border-2 border-dashed border-slate-300 rounded-3xl flex flex-col items-center">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
            <QRCodeSVG
              value={queueUrl}
              size={200}
              level="H"
              includeMargin={true}
            />
          </div>

          <div className="mt-4">
            <p className="text-base font-extrabold text-slate-900">
              Scan to Join Our Queue
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Quick • Easy • Zero Physical Line
            </p>
          </div>
        </div>

        {/* 3 Step Instruction Banner */}
        <div className="w-full grid grid-cols-3 gap-2 py-3 px-2 bg-blue-50/80 rounded-2xl border border-blue-100 text-center">
          <div>
            <p className="text-[10px] font-black text-blue-600 uppercase">Step 1</p>
            <p className="text-xs font-bold text-slate-800">Scan QR</p>
          </div>
          <div className="border-x border-blue-200">
            <p className="text-[10px] font-black text-blue-600 uppercase">Step 2</p>
            <p className="text-xs font-bold text-slate-800">Get Token</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-blue-600 uppercase">Step 3</p>
            <p className="text-xs font-bold text-slate-800">Relax & Wait</p>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-6 text-center">
          <p className="text-[11px] text-slate-400 font-medium break-all">
            {queueUrl}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">
            Powered by Qnext • No mobile app download required
          </p>
        </div>
      </div>
    </div>
  );
}
