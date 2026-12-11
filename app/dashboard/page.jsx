'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { requireOwnerSession, signOutUser } from '@/lib/auth';
import { normalizeServicesList } from '@/lib/businessConfig';
import { getBusinessDate } from '@/lib/businessDate';
import QueueHistorySection from '@/components/QueueHistorySection';
import AnalyticsSection from '@/components/AnalyticsSection';
import {
  Users,
  CheckCircle2,
  Clock,
  Volume2,
  VolumeX,
  Plus,
  QrCode,
  ArrowRight,
  RefreshCw,
  Settings,
  LogOut,
  PauseCircle,
  PlayCircle,
  ExternalLink,
  Printer,
  MessageSquare,
  Check,
  SkipForward,
  Menu,
  X,
  AlertCircle,
  LayoutDashboard,
  RotateCcw,
  Sun,
  Coins,
  History,
  BarChart3,
} from 'lucide-react';
import { toast } from 'sonner';

/**
 * Build a pre-filled WhatsApp click-to-chat URL (wa.me) for a token if a 10-digit phone exists.
 */
function buildWhatsAppPingUrl({ token, business, spotsAway = 0 }) {
  if (!token || !business?.slug) return null;
  const digits = (token.phone || '').replace(/\D/g, '').slice(-10);
  if (digits.length !== 10) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const liveUrl = `${origin}/q/${business.slug}/token/${token.id}`;

  let text = '';
  if (spotsAway === 'confirmed') {
    text = `Hi ${token.customer_name}, your Token #${token.token_number} at ${business.name} is confirmed! Track your live queue status here: ${liveUrl}`;
  } else if (spotsAway === 0) {
    text = `Hi ${token.customer_name}, your Token #${token.token_number} at ${business.name} is NEXT! Please come to the counter now. Live status: ${liveUrl}`;
  } else {
    text = `Hi ${token.customer_name}, your Token #${token.token_number} at ${business.name} is just ${spotsAway} ${spotsAway === 1 ? 'turn' : 'turns'
      } away! Please come near the counter. Live status: ${liveUrl}`;
  }

  return `https://wa.me/91${digits}?text=${encodeURIComponent(text)}`;
}

/**
 * Format elapsed waiting time cleanly from a token's created_at timestamp.
 */
function formatWaitTime(createdAt, nowMs) {
  if (!createdAt) return null;
  const createdMs = new Date(createdAt).getTime();
  if (!Number.isFinite(createdMs)) return null;

  const diffMins = Math.max(0, Math.floor((nowMs - createdMs) / 60000));
  if (diffMins < 1) return 'Just joined';
  if (diffMins < 60) return `${diffMins}m waiting`;
  const hrs = Math.floor(diffMins / 60);
  const remMins = diffMins % 60;
  return remMins > 0 ? `${hrs}h ${remMins}m waiting` : `${hrs}h waiting`;
}

/**
 * Return a clean time-of-day greeting for the reception welcome banner.
 */
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function StaffDashboard() {
  const router = useRouter();

  const [business, setBusiness] = useState(null);
  const [queue, setQueue] = useState(null);
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Walk-in modal state
  const [showWalkinModal, setShowWalkinModal] = useState(false);
  const [walkinName, setWalkinName] = useState('');
  const [walkinPhone, setWalkinPhone] = useState('');
  const [walkinService, setWalkinService] = useState('General Service');
  const [addingWalkin, setAddingWalkin] = useState(false);
  const [createdWalkinToken, setCreatedWalkinToken] = useState(null);

  // Interactive UI states
  const [actionLoading, setActionLoading] = useState(false);
  const [togglingQueue, setTogglingQueue] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('waiting'); // 'waiting' | 'completed' | 'skipped'
  const [dashboardSection, setDashboardSection] = useState('live'); // 'live' | 'history' | 'analytics'
  const [showAllRows, setShowAllRows] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [nowMs, setNowMs] = useState(0);
  const [greeting, setGreeting] = useState('Welcome back');

  useEffect(() => {
    setGreeting(getGreeting());
    setNowMs(Date.now());
  }, []);

  const loadQueueAndTokens = useCallback(async (bizData) => {
    if (!bizData?.id || !supabase) return;

    const today = getBusinessDate(bizData.timezone || 'UTC', bizData.reset_time || '00:00');
    let { data: qData, error: qErr } = await supabase
      .from('queues')
      .select('*')
      .eq('business_id', bizData.id)
      .is('branch_id', null)
      .eq('date', today)
      .maybeSingle();

    if (qErr) throw qErr;

    if (!qData) {
      const { data: newQ, error: insertErr } = await supabase
        .from('queues')
        .insert({ business_id: bizData.id, date: today, current_token: 0, is_open: true })
        .select()
        .single();
      if (insertErr) throw insertErr;
      qData = newQ;
    }

    setQueue(qData);

    if (qData) {
      const { data: tokenList, error: tokErr } = await supabase
        .from('tokens')
        .select('*')
        .eq('queue_id', qData.id)
        .order('token_number', { ascending: true });

      if (tokErr) throw tokErr;
      setTokens(tokenList || []);
    }

    if (typeof bizData.credits_balance === 'number') {
      const { data: freshBiz } = await supabase
        .from('businesses')
        .select('credits_balance')
        .eq('id', bizData.id)
        .maybeSingle();
      if (typeof freshBiz?.credits_balance === 'number') {
        setBusiness((prev) => (prev ? { ...prev, credits_balance: freshBiz.credits_balance } : prev));
      }
    }

    setLoadError(null);
  }, []);

  const initDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const { business: ownerBiz, redirected } = await requireOwnerSession(router, {
        requireBusiness: true,
      });

      if (redirected || !ownerBiz) return;

      setBusiness(ownerBiz);
      const bizServices = normalizeServicesList(ownerBiz.services);
      setWalkinService(bizServices[0]);

      await loadQueueAndTokens(ownerBiz);
    } catch (err) {
      console.error(err);
      setLoadError(err?.message || 'Unable to load your queue dashboard right now.');
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [router, loadQueueAndTokens]);

  useEffect(() => {
    initDashboard();
  }, [initDashboard]);

  // Refresh elapsed wait-time labels every minute
  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  // Realtime sync for new customer joins & status updates
  useEffect(() => {
    if (!queue?.id || !business?.id || !supabase) return;

    const channel = supabase
      .channel(`staff-queue-sync-${queue.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tokens', filter: `queue_id=eq.${queue.id}` },
        () => {
          loadQueueAndTokens(business);
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'queues', filter: `id=eq.${queue.id}` },
        (payload) => {
          setQueue(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queue?.id, business, loadQueueAndTokens]);

  const playChime = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.45);
    } catch {
      // Audio playback may be blocked prior to user interaction
    }
  }, [soundEnabled]);

  const handleCallNext = async () => {
    if (!queue || actionLoading) return;

    const waitingTokens = tokens.filter((t) => t.status === 'waiting');
    if (waitingTokens.length === 0) {
      return toast.info('No more waiting customers in line!');
    }

    const nextUp = waitingTokens[0];
    const currentlyServing = tokens.find(
      (t) => t.token_number === queue.current_token && t.status === 'serving'
    );

    try {
      setActionLoading(true);
      playChime();

      if (currentlyServing) {
        await supabase
          .from('tokens')
          .update({ status: 'completed', completed_at: new Date().toISOString() })
          .eq('id', currentlyServing.id);
      }

      await supabase
        .from('queues')
        .update({ current_token: nextUp.token_number })
        .eq('id', queue.id);

      await supabase
        .from('tokens')
        .update({ status: 'serving', serving_at: new Date().toISOString() })
        .eq('id', nextUp.id);

      toast.success(`Calling Token #${nextUp.token_number} (${nextUp.customer_name})`);
      await loadQueueAndTokens(business);
    } catch (err) {
      console.error(err);
      toast.error('Failed to advance queue');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkDone = async (tokenId) => {
    try {
      await supabase
        .from('tokens')
        .update({ status: 'completed' })
        .eq('id', tokenId);

      toast.success('Token marked completed');
      await loadQueueAndTokens(business);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleSkip = async (tokenId) => {
    try {
      await supabase
        .from('tokens')
        .update({ status: 'skipped', skipped_at: new Date().toISOString() })
        .eq('id', tokenId);

      toast.info('Token skipped (no-show)');
      await loadQueueAndTokens(business);
    } catch {
      toast.error('Failed to skip token');
    }
  };

  const handleRestoreToQueue = async (tokenId) => {
    try {
      await supabase
        .from('tokens')
        .update({ status: 'waiting' })
        .eq('id', tokenId);

      toast.success('Customer restored to waiting queue');
      await loadQueueAndTokens(business);
    } catch {
      toast.error('Could not restore token');
    }
  };

  const handleToggleQueueOpen = async () => {
    if (!queue || togglingQueue) return;

    const nextState = !queue.is_open;
    try {
      setTogglingQueue(true);
      const { data, error } = await supabase
        .from('queues')
        .update({ is_open: nextState })
        .eq('id', queue.id)
        .select()
        .single();

      if (error) throw error;
      setQueue(data);
      toast.success(nextState ? 'Queue is now OPEN for walk-ins' : 'Queue is PAUSED for new joins');
    } catch {
      toast.error('Could not update queue status');
    } finally {
      setTogglingQueue(false);
    }
  };

  const handleAddWalkin = async (e) => {
    e.preventDefault();
    if (!walkinName.trim()) return toast.error('Enter customer name');

    try {
      setAddingWalkin(true);

      const { data: { session } } = await supabase.auth.getSession();
      const headers = { 'Content-Type': 'application/json' };
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }

      const res = await fetch('/api/tokens', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          slug: business.slug,
          customerName: walkinName.trim(),
          phone: walkinPhone.trim(),
          serviceType: walkinService,
          isWalkin: true,
        }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result?.error || 'Could not add walk-in');

      if (typeof result.remainingCredits === 'number') {
        setBusiness((prev) =>
          prev ? { ...prev, credits_balance: result.remainingCredits } : prev
        );
      }

      const submittedPhone = walkinPhone.trim();
      setCreatedWalkinToken({
        ...result.token,
        phone: submittedPhone,
      });
      setWalkinName('');
      setWalkinPhone('');
      setShowWalkinModal(false);
      setActiveTab('waiting');
      await loadQueueAndTokens(business);
    } catch (err) {
      console.error(err);
      toast.error(err?.message || 'Could not add walk-in');
    } finally {
      setAddingWalkin(false);
    }
  };

  // Loading Skeleton State
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="bg-white border-b border-slate-200/80 h-14 sm:h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="h-7 w-24 rounded-lg bg-slate-200/70 animate-pulse" />
          <div className="h-9 w-28 rounded-xl bg-slate-200/70 animate-pulse" />
        </header>
        <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
          <div className="h-28 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="h-24 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
            <div className="h-24 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
            <div className="col-span-2 sm:col-span-1 h-24 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 h-80 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
            <div className="lg:col-span-7 h-80 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
          </div>
        </main>
      </div>
    );
  }

  // Error State
  if (loadError) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-sm w-full bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-950">Could not load dashboard</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">{loadError}</p>
          </div>
          <button
            type="button"
            onClick={initDashboard}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const businessServices = normalizeServicesList(business?.services);
  const waitingList = tokens.filter((t) => t.status === 'waiting');
  const completedList = tokens.filter((t) => t.status === 'completed');
  const skippedList = tokens.filter((t) => t.status === 'skipped');

  const currentTokenNum = queue?.current_token || 0;
  const currentServingToken = tokens.find(
    (t) => t.token_number === currentTokenNum && t.status === 'serving'
  );
  const nextWaitingToken = waitingList[0] || null;
  const isQueueOpen = queue?.is_open !== false;

  const activeList =
    activeTab === 'waiting'
      ? waitingList
      : activeTab === 'completed'
        ? completedList
        : skippedList;

  const visibleRows =
    showAllRows || activeList.length <= 6 ? activeList : activeList.slice(0, 6);

  const walkinWhatsappHref = buildWhatsAppPingUrl({
    token: createdWalkinToken,
    business,
    spotsAway: 'confirmed',
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col overflow-x-clip">
      {/* Top Header */}
      <header
        className={`bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 ${createdWalkinToken ? 'print:hidden' : ''
          }`}
      >
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2.5 sm:gap-4">
          {/* Left: Qnext Logo + Business Name + Status Dot */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <Link href="/" className="flex items-center shrink-0">
              <img
                src="/qnext.jpeg"
                alt="Qnext"
                className="h-7 sm:h-9 w-auto object-contain mix-blend-multiply select-none"
              />
            </Link>

            <span className="h-5 w-px bg-slate-200 shrink-0" aria-hidden="true" />

            <div className="min-w-0">
              <p className="text-sm sm:text-[15px] font-bold text-slate-950 truncate leading-tight">
                {business?.name || 'Staff Reception'}
              </p>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 mt-0.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${isQueueOpen ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                />
                <span className="truncate">
                  {isQueueOpen ? 'Queue Open • Accepting Customers' : 'Queue Paused'}
                </span>
              </div>
            </div>
          </div>

          {/* Desktop & Tablet Actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleQueueOpen}
              disabled={togglingQueue}
              title={isQueueOpen ? 'Pause new QR joins' : 'Resume accepting new QR joins'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${isQueueOpen
                ? 'bg-white border-slate-200 text-slate-700 hover:bg-amber-50 hover:text-amber-800 hover:border-amber-200'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                }`}
            >
              {isQueueOpen ? (
                <>
                  <PauseCircle className="w-4 h-4" />
                  <span>Pause Queue</span>
                </>
              ) : (
                <>
                  <PlayCircle className="w-4 h-4" />
                  <span>Resume Queue</span>
                </>
              )}
            </button>

            <Link
              href="/dashboard/qr"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
            >
              <QrCode className="w-4 h-4 text-blue-600" />
              <span>QR Poster</span>
            </Link>

            <Link
              href="/dashboard/settings"
              title="Business Settings"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
            >
              <Settings className="w-4 h-4 text-slate-500" />
              <span className="hidden lg:inline">Settings</span>
            </Link>

            <button
              type="button"
              onClick={() => setShowWalkinModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs shadow-blue-500/20 transition active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Walk-in</span>
            </button>

            <button
              type="button"
              onClick={() => signOutUser(router)}
              title="Sign Out"
              aria-label="Sign Out"
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Primary Action + Compact Menu */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowWalkinModal(true)}
              className="inline-flex items-center gap-1 px-2.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Walk-in</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle dashboard menu"
              className="p-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl transition cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Compact Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200/80 bg-white px-4 py-3 space-y-2 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-100">
              <span>
                Queue:{' '}
                <strong className={isQueueOpen ? 'text-emerald-700' : 'text-amber-700'}>
                  {isQueueOpen ? 'Open' : 'Paused'}
                </strong>
              </span>
              {business?.slug && (
                <Link
                  href={`/q/${business.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-blue-600 font-semibold inline-flex items-center gap-1"
                >
                  <span>Open Customer View</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleToggleQueueOpen();
                }}
                disabled={togglingQueue}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 cursor-pointer"
              >
                {isQueueOpen ? (
                  <>
                    <PauseCircle className="w-4 h-4 text-amber-600" />
                    <span>Pause Queue</span>
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-4 h-4 text-emerald-600" />
                    <span>Resume Queue</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  signOutUser(router);
                }}
                className="col-span-2 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-rose-200/70 text-xs font-semibold text-rose-600 bg-rose-50/50 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main
        className={`flex-1 max-w-7xl mx-auto w-full px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 md:pb-10 space-y-4 sm:space-y-5 ${createdWalkinToken ? 'print:hidden' : ''
          }`}
      >
        {/* Welcome Banner Card with QNext Counter Photo */}
        <section
          aria-label="Business overview banner"
          className="relative bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden"
        >
          {/* Right-side Reception Image (hidden on very narrow mobile so Active Counter stays above the fold) */}
          <div className="hidden sm:block absolute inset-y-0 right-0 w-[56%] lg:w-[50%] pointer-events-none select-none">
            <img
              src="/dashboard-banner.jpg"
              alt="QNext QR standee and reception counter"
              className="w-full h-full object-cover object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent" />
          </div>

          <div className="relative z-10 px-4 py-4 sm:px-7 sm:py-6 flex items-center justify-between">
            <div className="min-w-0 max-w-xl">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
                  <Sun className="w-4 h-4" />
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
                  {greeting}!
                </h1>
              </div>

              <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                {waitingList.length > 0
                  ? `${waitingList.length} ${waitingList.length === 1 ? 'customer' : 'customers'} waiting in line right now.`
                  : "Here's what's happening at your counter today."}
              </p>
            </div>
          </div>
        </section>

        {/* Dashboard Section Switcher: Live Queue | Queue History | Analytics */}
        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/90 shadow-xs w-fit">
          <button
            type="button"
            onClick={() => setDashboardSection('live')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${dashboardSection === 'live'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
              }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Live Queue
          </button>
          <button
            type="button"
            onClick={() => setDashboardSection('history')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${dashboardSection === 'history'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
              }`}
          >
            <History className="w-3.5 h-3.5" />
            Queue History
          </button>
          <button
            type="button"
            onClick={() => setDashboardSection('analytics')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${dashboardSection === 'analytics'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
              }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Analytics
          </button>
        </div>

        {dashboardSection === 'history' && <QueueHistorySection />}
        {dashboardSection === 'analytics' && <AnalyticsSection />}

        <div className={dashboardSection === 'live' ? 'space-y-4 sm:space-y-5' : 'hidden'}>

          {/* Summary Overview Cards: 2-col on mobile (3rd spans 2 cols), 3-col on sm+ */}
          <section aria-label="Queue summary" className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveTab('waiting');
                setShowAllRows(false);
              }}
              className={`text-left bg-white p-3.5 sm:p-5 rounded-2xl border shadow-xs transition cursor-pointer min-w-0 ${activeTab === 'waiting'
                ? 'border-blue-200 ring-1 ring-blue-600/10'
                : 'border-slate-200/80 hover:border-slate-300'
                }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-500 truncate">Waiting Customers</p>
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-extrabold text-slate-950 mt-2">
                {waitingList.length}
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('completed');
                setShowAllRows(false);
              }}
              className={`text-left bg-white p-3.5 sm:p-5 rounded-2xl border shadow-xs transition cursor-pointer min-w-0 ${activeTab === 'completed'
                ? 'border-emerald-200 ring-1 ring-emerald-600/10'
                : 'border-slate-200/80 hover:border-slate-300'
                }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-500 truncate">Served Customers</p>
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-extrabold text-slate-950 mt-2">
                {completedList.length}
              </p>
            </button>

            <div className="col-span-2 sm:col-span-1 bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-500 truncate">Avg Wait Time</p>
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-extrabold text-slate-950 mt-2">
                {business?.avg_wait_mins || 15} min
              </p>
            </div>
          </section>

          {/* Main Workspace: Active Counter (5 cols on lg+) + Waiting Queue (7 cols on lg+) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
                {/* Left Column: Active Counter */}
                <section
                  aria-label="Active Counter"
                  className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-4 sm:p-6 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${isQueueOpen ? 'bg-blue-600' : 'bg-amber-500'
                            }`}
                        />
                        <h2 className="font-bold text-sm sm:text-base text-slate-950">Now Serving</h2>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-500">Station #1</span>
                        <button
                          type="button"
                          onClick={() => setSoundEnabled((prev) => !prev)}
                          title={soundEnabled ? 'Mute counter chime' : 'Unmute counter chime'}
                          aria-label={soundEnabled ? 'Mute counter chime' : 'Unmute counter chime'}
                          className="p-1.5 rounded-lg border border-slate-200/80 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition cursor-pointer"
                        >
                          {soundEnabled ? (
                            <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                          ) : (
                            <VolumeX className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Giant Current Token Display */}
                    <div className="text-center py-6 sm:py-7 px-4 bg-slate-50/90 rounded-2xl border border-slate-200/70 mt-4">
                      <p className="font-mono tabular-nums text-5xl sm:text-6xl font-extrabold text-slate-950 tracking-tight">
                        #{currentTokenNum || '-'}
                      </p>

                      {currentServingToken ? (
                        <div className="mt-2.5 space-y-0.5">
                          <p className="font-bold text-slate-900 text-base truncate">
                            {currentServingToken.customer_name}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {currentServingToken.service_type}
                            {currentServingToken.phone ? ` • ${currentServingToken.phone}` : ''}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 mt-2 font-medium">
                          No customer currently being served
                        </p>
                      )}
                    </div>

                    {/* Next Customer Strip */}
                    <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-500 shrink-0">Next customer</span>
                      {nextWaitingToken ? (
                        <span className="font-semibold text-slate-900 truncate">
                          <span className="font-mono tabular-nums font-bold text-blue-600">
                            #{nextWaitingToken.token_number}
                          </span>{' '}
                          • {nextWaitingToken.customer_name}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">None in line</span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 space-y-2.5">
                    <button
                      type="button"
                      onClick={handleCallNext}
                      disabled={actionLoading || waitingList.length === 0}
                      className="w-full min-h-[48px] py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base rounded-xl shadow-sm shadow-blue-600/20 flex items-center justify-center gap-2 transition active:scale-[0.99] disabled:opacity-55 disabled:hover:bg-blue-600 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {actionLoading ? (
                        <RefreshCw className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <Volume2 className="w-5 h-5" />
                          <span>Call Next Customer</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={!currentServingToken}
                        onClick={() => currentServingToken && handleMarkDone(currentServingToken.id)}
                        className="min-h-[42px] py-2 px-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 transition disabled:opacity-55 disabled:hover:bg-emerald-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>Mark Done</span>
                      </button>

                      <button
                        type="button"
                        disabled={!currentServingToken}
                        onClick={() => currentServingToken && handleSkip(currentServingToken.id)}
                        className="min-h-[42px] py-2 px-3 bg-rose-50/70 hover:bg-rose-100 border border-rose-200/80 text-rose-700 text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 transition disabled:opacity-55 disabled:hover:bg-rose-50/70 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <SkipForward className="w-4 h-4" />
                        <span>Skip</span>
                      </button>
                    </div>
                  </div>
                </section>

                {/* Right Column: Interactive Queue List (Waiting / Served / Skipped) */}
                    <section
                      aria-label="Queue list"
                      className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-4 sm:p-6 shadow-xs flex flex-col"
                    >
                      {/* Tabs Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
                        <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('waiting');
                              setShowAllRows(false);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${activeTab === 'waiting'
                              ? 'bg-white text-slate-950 shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                              }`}
                          >
                            Waiting ({waitingList.length})
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('completed');
                              setShowAllRows(false);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${activeTab === 'completed'
                              ? 'bg-white text-slate-950 shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                              }`}
                          >
                            Served ({completedList.length})
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('skipped');
                              setShowAllRows(false);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${activeTab === 'skipped'
                              ? 'bg-white text-slate-950 shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                              }`}
                          >
                            Skipped ({skippedList.length})
                          </button>
                        </div>

                        {business?.slug && (
                          <Link
                            href={`/q/${business.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                          >
                            <span>View Queue</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        )}
                      </div>

                      {/* List Body */}
                      {activeList.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center py-10 sm:py-12 px-4">
                          <div className="w-24 h-16 rounded-2xl bg-blue-50/70 flex items-center justify-center mb-3.5">
                            <svg
                              viewBox="0 0 96 64"
                              className="w-20 h-14"
                              fill="none"
                              aria-hidden="true"
                            >
                              <circle cx="28" cy="24" r="8" fill="#93C5FD" />
                              <path d="M14 48c0-7.2 6.3-13 14-13s14 5.8 14 13H14z" fill="#BFDBFE" />
                              <circle cx="68" cy="24" r="8" fill="#93C5FD" />
                              <path d="M54 48c0-7.2 6.3-13 14-13s14 5.8 14 13H54z" fill="#BFDBFE" />
                              <circle cx="48" cy="20" r="10" fill="#2563EB" />
                              <path d="M30 50c0-8.8 8.1-16 18-16s18 7.2 18 16H30z" fill="#60A5FA" />
                            </svg>
                          </div>
                          <p className="font-bold text-sm text-slate-950">
                            {activeTab === 'waiting'
                              ? 'All caught up!'
                              : activeTab === 'completed'
                                ? 'No customers served yet'
                                : 'No skipped tokens today'}
                          </p>
                          <p className="text-xs text-slate-500 mt-1 max-w-xs">
                            {activeTab === 'waiting'
                              ? 'No customers waiting in line right now.'
                              : activeTab === 'completed'
                                ? 'Completed customers will appear here once served.'
                                : 'Customers marked as skipped can be restored here.'}
                          </p>

                          {activeTab === 'waiting' && (
                            <button
                              type="button"
                              onClick={() => setShowWalkinModal(true)}
                              className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold transition cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5 text-blue-600" />
                              <span>Add Walk-in</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <>
                          <div className="mt-3.5 space-y-2.5 lg:max-h-[440px] lg:overflow-y-auto lg:pr-1">
                            {visibleRows.map((t, idx) => {
                              const spotsAway = currentServingToken ? idx + 1 : idx;
                              const waPingHref = buildWhatsAppPingUrl({
                                token: t,
                                business,
                                spotsAway,
                              });
                              const waitLabel = formatWaitTime(t.created_at, nowMs);

                              return (
                                <div
                                  key={t.id}
                                  className="p-3 sm:p-3.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                                >
                                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 font-mono tabular-nums font-bold text-sm flex items-center justify-center shrink-0">
                                      #{t.token_number}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-2 min-w-0">
                                        <p className="font-bold text-sm text-slate-900 truncate">
                                          {t.customer_name}
                                        </p>
                                        {activeTab === 'waiting' && idx === 0 && (
                                          <span className="text-[11px] font-bold text-blue-600 shrink-0">
                                            • Next up
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                                        <span>{t.service_type || 'General Service'}</span>
                                        {activeTab === 'waiting' && waitLabel && <span> • {waitLabel}</span>}
                                        {t.phone && (
                                          <span className="hidden sm:inline text-slate-400">
                                            {' '}
                                            • {t.phone}
                                          </span>
                                        )}
                                      </p>
                                    </div>
                                  </div>

                                  {activeTab === 'waiting' ? (
                                    <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/70 shrink-0">
                                      {waPingHref && (
                                        <a
                                          href={waPingHref}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          title="Send turn alert on WhatsApp"
                                          className="flex-1 sm:flex-initial min-h-[34px] px-2.5 py-1.5 bg-emerald-50 border border-emerald-200 hover:bg-emerald-600 text-emerald-700 hover:text-white text-xs font-semibold rounded-lg transition inline-flex items-center justify-center gap-1"
                                        >
                                          <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                                          <span>WhatsApp</span>
                                        </a>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => handleMarkDone(t.id)}
                                        className="flex-1 sm:flex-initial min-h-[34px] px-3 py-1.5 bg-white border border-slate-200 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700 text-slate-700 text-xs font-semibold rounded-lg transition cursor-pointer"
                                      >
                                        Done
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleSkip(t.id)}
                                        className="min-h-[34px] px-2.5 py-1.5 text-slate-500 hover:text-rose-600 text-xs font-semibold rounded-lg hover:bg-rose-50 transition cursor-pointer"
                                        title="Skip customer (no-show)"
                                      >
                                        Skip
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/70 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => handleRestoreToQueue(t.id)}
                                        className="w-full sm:w-auto min-h-[34px] px-3 py-1.5 bg-white border border-slate-200 hover:border-blue-200 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-semibold rounded-lg transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
                                      >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                        <span>Restore to Queue</span>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {activeList.length > 6 && (
                            <div className="mt-3 pt-3 border-t border-slate-100 text-center">
                              <button
                                type="button"
                                onClick={() => setShowAllRows((prev) => !prev)}
                                className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                              >
                                {showAllRows ? 'Show fewer' : `View All (${activeList.length})`}
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </section>
              </div>
        </div>
      </main>

      {/* Mobile Compact Bottom Navigation */}
              <nav
                aria-label="Mobile dashboard navigation"
                className={`md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 py-1.5 grid grid-cols-3 gap-1 ${createdWalkinToken ? 'print:hidden' : ''
                  }`}
              >
                <Link
                  href="/dashboard"
                  className="flex flex-col items-center justify-center py-1.5 rounded-xl text-blue-600 bg-blue-50/70 font-semibold"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="text-[11px] mt-0.5">Counter</span>
                </Link>

                <Link
                  href="/dashboard/qr"
                  className="flex flex-col items-center justify-center py-1.5 rounded-xl text-slate-600 hover:text-slate-900 font-medium"
                >
                  <QrCode className="w-4 h-4" />
                  <span className="text-[11px] mt-0.5">QR Poster</span>
                </Link>

                <Link
                  href="/dashboard/settings"
                  className="flex flex-col items-center justify-center py-1.5 rounded-xl text-slate-600 hover:text-slate-900 font-medium"
                >
                  <Settings className="w-4 h-4" />
                  <span className="text-[11px] mt-0.5">Settings</span>
                </Link>
              </nav>

              {/* Add Walk-in Modal */}
              {showWalkinModal && (
                <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
                  <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto">
                    <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                      <h3 className="font-bold text-base sm:text-lg text-slate-950">
                        Add Walk-in Customer
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowWalkinModal(false)}
                        aria-label="Close modal"
                        className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <form onSubmit={handleAddWalkin} className="mt-4 space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Customer Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Ramesh Kumar"
                          value={walkinName}
                          onChange={(e) => setWalkinName(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Phone Number <span className="text-slate-400 font-normal">(Optional)</span>
                        </label>
                        <input
                          type="tel"
                          placeholder="Leave empty if customer has no phone"
                          value={walkinPhone}
                          onChange={(e) => setWalkinPhone(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-2">
                          Service / Option
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {businessServices.map((srv) => {
                            const selected = walkinService === srv;
                            return (
                              <button
                                key={srv}
                                type="button"
                                onClick={() => setWalkinService(srv)}
                                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${selected
                                  ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                                  }`}
                              >
                                {srv}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-2 flex flex-col-reverse sm:flex-row gap-2.5">
                        <button
                          type="button"
                          onClick={() => setShowWalkinModal(false)}
                          className="w-full sm:w-1/2 min-h-[44px] py-2.5 text-slate-700 font-semibold text-sm bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={addingWalkin}
                          className="w-full sm:w-1/2 min-h-[44px] py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-xs transition cursor-pointer disabled:opacity-70"
                        >
                          {addingWalkin ? 'Adding...' : 'Generate Token'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Walk-in Token Generated Confirmation Card / Mini Slip */}
              {createdWalkinToken && (
                <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 print:static print:bg-white print:p-0">
                  <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-slate-200 text-center print:shadow-none print:border-2 print:border-dashed print:border-slate-400 print:rounded-xl">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mx-auto mb-3 print:hidden">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>

                    <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                      {business?.name}
                    </p>
                    <h3 className="text-lg font-extrabold text-slate-950 mt-1">
                      Token #{createdWalkinToken.token_number} Generated for {createdWalkinToken.customer_name}
                    </h3>

                    {/* Printable Mini Slip Ticket */}
                    <div className="my-5 p-5 rounded-2xl bg-slate-50 border border-slate-200">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
                        Walk-In Token
                      </p>
                      <p className="font-mono tabular-nums text-5xl font-extrabold text-blue-700 tracking-tight my-1.5">
                        #{createdWalkinToken.token_number}
                      </p>
                      <p className="text-sm font-bold text-slate-900">{createdWalkinToken.customer_name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{createdWalkinToken.service_type}</p>
                      <p className="text-[11px] font-semibold text-slate-400 mt-3 pt-2.5 border-t border-slate-200">
                        Currently Serving: #{currentTokenNum || '-'} • Est. Wait: ~
                        {Math.max(0, waitingList.length - 1) * (business?.avg_wait_mins || 15)} mins
                      </p>
                    </div>

                    <p className="text-xs text-slate-500 mb-5 print:hidden">
                      Tell the customer their token number or print this mini slip for them.
                    </p>

                    <div className="space-y-2.5 print:hidden">
                      {walkinWhatsappHref && (
                        <a
                          href={walkinWhatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full min-h-[44px] py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>Send Live Link on WhatsApp</span>
                        </a>
                      )}

                      <div className="flex gap-2.5">
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="w-1/2 min-h-[44px] py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                          <span>Print Slip</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCreatedWalkinToken(null)}
                          className="w-1/2 min-h-[44px] py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition cursor-pointer"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
}
