import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

/**
 * Clean, minimal, premium split-screen layout for /login and /signup.
 * Left (desktop): Full-bleed Qnext visual with subtle bottom tagline.
 * Right: Full-height soft icy-blue panel with rounded-left curve overlapping the visual.
 */
export default function AuthSplitShell({
  children,
  rightPanel,
  leftTitle,
  leftHighlight,
  leftSubtitle,
}) {
  return (
    <div className="min-h-screen bg-[#EEF3FF] flex flex-col lg:flex-row relative overflow-x-hidden">
      {/* Left Half (Desktop): Full-Bleed Qnext Showcase Image */}
      <div className="hidden lg:block lg:w-[54%] relative min-h-screen overflow-hidden select-none">
        <div className="absolute inset-0">{rightPanel}</div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-slate-950/10" />

        {leftTitle && (
          <div className="absolute bottom-10 left-10 right-16 z-10 max-w-lg">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/15 text-white/95 backdrop-blur-md border border-white/20 mb-3">
              Qnext Virtual Queue
            </span>
            <h1 className="text-3xl xl:text-4xl font-black text-white tracking-tight leading-tight">
              {leftTitle}{' '}
              {leftHighlight && <span className="text-sky-300">{leftHighlight}</span>}
            </h1>
            {leftSubtitle && (
              <p className="text-sm text-slate-200/90 mt-2 leading-relaxed">
                {leftSubtitle}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Right Half: Full-Height Soft Icy-Blue Panel with Subtle Curved Overlap */}
      <div className="flex-1 lg:w-[46%] lg:-ml-6 relative z-20 min-h-screen bg-gradient-to-br from-[#EDF3FF] via-[#F7F9FF] to-white lg:rounded-l-2xl lg:shadow-2xl lg:shadow-slate-950/20 flex flex-col justify-between px-5 py-6 sm:px-10 sm:py-8 lg:px-12">
        {/* Panel Top Bar: Logo + Back to Home */}
        <header className="flex items-center justify-between gap-3 w-full max-w-[420px] mx-auto">
          <Link href="/" className="flex items-center shrink-0">
            <img
              src="/qnext.jpeg"
              alt="Qnext"
              className="h-8 sm:h-9 w-auto object-contain mix-blend-multiply select-none"
            />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-950 bg-white/80 hover:bg-white px-3 py-1.5 rounded-xl border border-slate-200/80 shadow-2xs transition whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </header>

        {/* Center Form Container */}
        <main className="w-full max-w-[420px] mx-auto my-auto py-6 sm:py-8">
          {children}
        </main>

        {/* Minimal Footer */}
        <footer className="w-full max-w-[420px] mx-auto text-center lg:text-left text-[11px] text-slate-400">
          &copy; {new Date().getFullYear()} Qnext Technologies • Zero upfront cost
        </footer>
      </div>
    </div>
  );
}
