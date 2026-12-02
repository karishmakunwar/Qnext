import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

/**
 * Centered split-screen layout for /login and /signup.
 * Features a full-width top header, a responsive page heading (visible on mobile & desktop),
 * a desktop-only showcase visual on the left, and a compact form card on the right.
 */
export default function AuthSplitShell({
  children,
  rightPanel,
  leftTitle,
  leftHighlight,
  leftSubtitle,
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Global Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/qnext.jpeg"
              alt="Qnext"
              className="h-8 sm:h-9 w-auto object-contain mix-blend-multiply select-none"
            />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-950 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 flex flex-col justify-center max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        {/* Responsive Top Page Heading (visible on Mobile + Desktop) */}
        {leftTitle && (
          <div className="text-center max-w-3xl mx-auto mb-5 sm:mb-6">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight leading-tight">
              {leftTitle}{' '}
              {leftHighlight && <span className="text-blue-600">{leftHighlight}</span>}
            </h1>
            {leftSubtitle && (
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed max-w-xl mx-auto">
                {leftSubtitle}
              </p>
            )}
          </div>
        )}

        {/* Split Layout: Left Visual (Desktop only) + Right Form Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left (Desktop only): Clean Visual aligned flush with top of form card */}
          <div className="hidden lg:block lg:col-span-6 lg:sticky lg:top-20">
            <div className="w-full h-[380px] rounded-3xl overflow-hidden border border-slate-200/90 shadow-xl shadow-slate-200/50 bg-white">
              {rightPanel}
            </div>
          </div>

          {/* Right: Crisp Form Card */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-200/50 p-6 sm:p-7">
            {children}
          </div>
        </div>
      </main>

      {/* Footer Note */}
      <footer className="max-w-6xl w-full mx-auto px-4 py-4 text-center text-[11px] text-slate-400">
        &copy; {new Date().getFullYear()} Qnext Technologies • Zero upfront cost
      </footer>
    </div>
  );
}
