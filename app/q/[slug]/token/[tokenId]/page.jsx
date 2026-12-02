'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import confetti from 'canvas-confetti';
import {
  Clock,
  Bell,
  ArrowLeft,
  CheckCircle2,
  QrCode,
  ExternalLink,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

export default function TokenStatusPage() {
  const params = useParams();
  const slug = params?.slug;
  const tokenId = params?.tokenId;

  const [token, setToken] = useState(null);
  const [queue, setQueue] = useState(null);
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const confettiFiredRef = useRef(false);

  const fetchTokenStatus = useCallback(async ({ silent = false } = {}) => {
    if (!tokenId) return;

    try {
      if (!silent) setRefreshing(true);
      const res = await fetch(`/api/tokens/${tokenId}`, { cache: 'no-store' });
      if (!res.ok) {
        if (!silent) setToken(null);
        return;
      }

      const data = await res.json();
      setToken(data.token || null);
      setBusiness(data.business || null);
      setQueue(data.queue || null);

      if (data.token && !confettiFiredRef.current) {
        confettiFiredRef.current = true;
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
        });
      }
    } catch (err) {
      console.error('Failed to load token status:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [tokenId]);

  useEffect(() => {
    if (!tokenId || !slug) return;
    setLoading(true);
    fetchTokenStatus({ silent: true });
  }, [tokenId, slug, fetchTokenStatus]);

  // Realtime WebSocket Listener + 12s Polling Fallback
  useEffect(() => {
    if (!queue?.id || !token?.id) return;

    let queueChannel = null;
    let tokenChannel = null;

    if (supabase) {
      queueChannel = supabase
        .channel(`realtime-queue-${queue.id}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'queues', filter: `id=eq.${queue.id}` },
          (payload) => {
            setQueue((prev) => ({
              ...prev,
              current_token: payload.new.current_token,
              is_open: payload.new.is_open,
            }));
          }
        )
        .subscribe();

      tokenChannel = supabase
        .channel(`realtime-token-${token.id}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'tokens', filter: `id=eq.${token.id}` },
          (payload) => {
            setToken((prev) => ({
              ...prev,
              status: payload.new.status,
              token_number: payload.new.token_number,
              service_type: payload.new.service_type,
            }));
            if (typeof window !== 'undefined' && window.navigator?.vibrate) {
              window.navigator.vibrate([200, 100, 200]);
            }
          }
        )
        .subscribe();
    }

    // Backup polling if mobile network drops WebSocket connection
    const isActiveToken = token.status === 'waiting' || token.status === 'serving';
    const pollTimer = isActiveToken
      ? setInterval(() => {
        fetchTokenStatus({ silent: true });
      }, 12000)
      : null;

    return () => {
      if (supabase && queueChannel) supabase.removeChannel(queueChannel);
      if (supabase && tokenChannel) supabase.removeChannel(tokenChannel);
      if (pollTimer) clearInterval(pollTimer);
    };
  }, [queue?.id, token?.id, token?.status, fetchTokenStatus]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-slate-50">
        <h2 className="text-lg font-bold text-slate-900">Token Not Found</h2>
        <Link href={`/q/${slug}`} className="text-blue-600 font-semibold text-xs mt-3 underline">
          Join queue again
        </Link>
      </div>
    );
  }

  const currentServing = queue?.current_token || 0;
  const myTokenNum = token.token_number;
  const peopleAhead = Math.max(0, myTokenNum - currentServing - 1);
  const avgWait = business?.avg_wait_mins || 15;
  const estWaitMins = peopleAhead * avgWait;

  const isDone = token.status === 'completed';
  const isSkipped = token.status === 'skipped';
  const isMyTurn = !isDone && !isSkipped && (currentServing === myTokenNum || token.status === 'serving');
  const isClose = !isDone && !isSkipped && !isMyTurn && peopleAhead <= 2;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Slim Brand Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center shrink-0">
            <img
              src="/qnext.jpeg"
              alt="Qnext"
              className="h-7 sm:h-8 w-auto object-contain mix-blend-multiply select-none"
            />
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-6 sm:py-8">
        {/* Responsive Page Heading */}
        <div className="text-center max-w-md mx-auto mb-5 sm:mb-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-blue-600">
            {business?.name} • Virtual Pass
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight mt-1">
            {isMyTurn
              ? "It's your turn now!"
              : isDone
                ? 'Thanks for visiting!'
                : isSkipped
                  ? 'Token skipped'
                  : (
                    <>
                      Your live pass <span className="text-blue-600">is ready.</span>
                    </>
                  )}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
            Keep this page open or check WhatsApp — your queue status updates automatically.
          </p>
        </div>

        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200/90 overflow-hidden flex flex-col">

          {/* Dynamic Status Banners (Zero Emojis) */}
          {isDone ? (
            <div className="bg-slate-900 text-white p-4 text-center flex flex-col items-center">
              <div className="flex items-center gap-1.5 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Service Completed</span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Thank you for visiting {business?.name}.</p>
            </div>
          ) : isSkipped ? (
            <div className="bg-rose-600 text-white p-4 text-center flex flex-col items-center">
              <div className="flex items-center gap-1.5 font-bold text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>Token Marked No-Show / Skipped</span>
              </div>
              <p className="text-xs text-rose-100 mt-0.5">Please check with the reception desk to rejoin.</p>
            </div>
          ) : isMyTurn ? (
            <div className="bg-emerald-600 text-white p-4 text-center animate-pulse">
              <div className="flex items-center justify-center gap-1.5 font-black text-base">
                <Bell className="w-4 h-4" />
                <span>IT IS YOUR TURN NOW</span>
              </div>
              <p className="text-xs text-emerald-100 mt-0.5">Please proceed immediately to the counter.</p>
            </div>
          ) : isClose ? (
            <div className="bg-amber-500 text-white p-3 text-center">
              <p className="font-bold text-xs uppercase tracking-wide">
                Almost your turn ({peopleAhead === 0 ? 'Next in line' : `${peopleAhead} ahead`})
              </p>
              <p className="text-xs text-amber-100 mt-0.5">Please stay close to the reception counter.</p>
            </div>
          ) : null}

          {/* Core Token Card */}
          <div className="p-7 flex-1 flex flex-col items-center text-center justify-between">
            <div className="w-full">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Your Token Number
              </p>

              {/* Big Token Number */}
              <div className="my-5 inline-flex items-center justify-center w-36 h-36 rounded-3xl bg-blue-50/70 border border-blue-100 text-blue-600 shadow-sm">
                <span className="font-mono tabular-nums text-5xl font-extrabold tracking-tight">#{myTokenNum}</span>
              </div>

              <p className="text-sm font-bold text-slate-900">{token.customer_name}</p>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">{token.service_type}</p>

              {/* Currently Serving Box */}
              <div className="mt-6 bg-slate-50 border border-slate-200/80 rounded-2xl p-4 grid grid-cols-2 gap-4">
                <div className="border-r border-slate-200 pr-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Now Serving
                  </p>
                  <p className="font-mono tabular-nums text-2xl font-extrabold text-slate-900 mt-0.5">
                    #{currentServing || '-'}
                  </p>
                </div>
                <div className="pl-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Est. Wait
                  </p>
                  <p className="font-mono tabular-nums text-2xl font-extrabold text-blue-600 mt-0.5">
                    {isMyTurn || isDone ? '0m' : `~${estWaitMins}m`}
                  </p>
                </div>
              </div>

              {/* People Ahead Indicator */}
              {!isDone && !isSkipped && !isMyTurn && (
                <div className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-slate-600 bg-slate-100/70 py-2.5 px-4 rounded-xl">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>
                    <strong>
                      {peopleAhead} {peopleAhead === 1 ? 'person' : 'people'}
                    </strong>{' '}
                    ahead of you in line.
                  </span>
                </div>
              )}

              {/* WhatsApp Note */}
              <div className="mt-5 text-left p-3.5 bg-slate-50 border border-slate-200/70 rounded-xl flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Bell className="w-3.5 h-3.5" />
                </div>
                <div className="text-xs">
                  <p className="font-bold text-slate-800">You Can Walk Around</p>
                  <p className="text-slate-500 mt-0.5 leading-relaxed">
                    Screen updates automatically. We will also alert you when you are 2 spots away.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Links */}
            <div className="w-full mt-6 pt-4 border-t border-slate-100 space-y-2.5">
              {business?.menu_or_info_url && (
                <a
                  href={business.menu_or_info_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm shadow-blue-500/20"
                >
                  <span>View Menu / Services Info</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              <Link
                href={`/q/${slug}`}
                className="w-full py-3 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Book Another Token</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
