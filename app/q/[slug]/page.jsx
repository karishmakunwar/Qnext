'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { normalizeServicesList } from '@/lib/businessConfig';
import {
  Users,
  Clock,
  ArrowRight,
  ShieldCheck,
  User,
  QrCode,
  PauseCircle,
  RefreshCw,
  ExternalLink,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';

export default function JoinQueuePage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug;

  const [business, setBusiness] = useState(null);
  const [queue, setQueue] = useState(null);
  const [waitingCount, setWaitingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('');

  const loadQueueInfo = useCallback(async () => {
    if (!slug || !supabase) {
      setLoading(false);
      return;
    }

    try {
      const { data: bizData, error: bizError } = await supabase
        .from('businesses')
        .select('id, name, slug, category, avg_wait_mins, services, menu_or_info_url, is_active')
        .eq('slug', slug)
        .maybeSingle();

      if (bizError || !bizData) {
        setBusiness(null);
        setLoading(false);
        return;
      }

      setBusiness(bizData);
      const servicesList = normalizeServicesList(bizData.services);
      setService((prev) => (prev && servicesList.includes(prev) ? prev : servicesList[0]));

      const today = new Date().toISOString().split('T')[0];
      let { data: qData } = await supabase
        .from('queues')
        .select('id, current_token, is_open, date')
        .eq('business_id', bizData.id)
        .eq('date', today)
        .maybeSingle();

      if (!qData) {
        const { data: newQ } = await supabase
          .from('queues')
          .insert({ business_id: bizData.id, date: today, current_token: 0, is_open: true })
          .select('id, current_token, is_open, date')
          .single();
        qData = newQ;
      }

      setQueue(qData);

      if (qData) {
        const { count } = await supabase
          .from('tokens')
          .select('*', { count: 'exact', head: true })
          .eq('queue_id', qData.id)
          .eq('status', 'waiting');

        setWaitingCount(count || 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    setLoading(true);
    loadQueueInfo();
  }, [loadQueueInfo]);

  // Realtime listener so queue Open/Paused status and ahead count stay fresh
  useEffect(() => {
    if (!queue?.id || !supabase) return;

    const channel = supabase
      .channel(`join-page-${queue.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'queues', filter: `id=eq.${queue.id}` },
        (payload) => {
          setQueue((prev) => ({ ...prev, ...payload.new }));
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tokens', filter: `queue_id=eq.${queue.id}` },
        () => {
          loadQueueInfo();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queue?.id, loadQueueInfo]);

  const handleGetToken = async (e) => {
    e.preventDefault();

    if (!name.trim()) return toast.error('Please enter your name');
    if (!phone.trim() || phone.length < 10) {
      return toast.error('Please enter a valid 10-digit WhatsApp number');
    }

    try {
      setSubmitting(true);

      const res = await fetch('/api/tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          customerName: name.trim(),
          phone: phone.trim(),
          serviceType: service || 'General Service',
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        if (res.status === 409) {
          await loadQueueInfo();
        }
        throw new Error(result?.error || 'Could not book token');
      }

      toast.success(`Token #${result.token.token_number} booked!`);
      router.push(`/q/${slug}/token/${result.token.id}`);
    } catch (err) {
      console.error(err);
      toast.error(err?.message || 'Could not book token. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-slate-50">
        <h2 className="text-lg font-bold text-slate-900">Business Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">Please verify the QR code URL.</p>
      </div>
    );
  }

  const servicesList = normalizeServicesList(business.services);
  const isQueueClosed = business.is_active === false || queue?.is_open === false;
  const estWaitMins = waitingCount * (business.avg_wait_mins || 15);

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
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
            Skip the line at <span className="text-blue-600">{business.name}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
            Grab your digital token in seconds and get live WhatsApp updates before your turn.
          </p>
        </div>

        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200/90 overflow-hidden flex flex-col">
          {/* Clean Card Metrics Header */}
          <div className="p-5 sm:p-6 border-b border-slate-100 bg-white">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ahead</p>
                  <p className="font-mono tabular-nums text-sm font-extrabold text-slate-900">
                    {waitingCount} in line
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Est. Wait</p>
                  <p className="font-mono tabular-nums text-sm font-extrabold text-slate-900">
                    ~{estWaitMins} mins
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Body: Paused State or Join Form */}
          <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
          {isQueueClosed ? (
            <div className="my-auto py-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mx-auto">
                <PauseCircle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900">Queue is Currently Paused</h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                  {business.name} is temporarily not accepting new online tokens (Now Serving:{' '}
                  <span className="font-bold text-slate-800">#{queue?.current_token || '-'}</span>). Please check with the reception counter or refresh shortly.
                </p>
              </div>

              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => loadQueueInfo()}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Check Availability Again</span>
                </button>

                {business.menu_or_info_url && (
                  <a
                    href={business.menu_or_info_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-1.5 transition"
                  >
                    <span>View Menu / Services Info</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleGetToken} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Your Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  WhatsApp Phone Number
                </label>
                <div className="relative">
                  <span className="text-xs font-bold text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>You will get token updates & 2-turn-away WhatsApp alerts.</span>
                </p>
              </div>

              {/* Dynamic Services / Options Pills */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Select Service / Option
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {servicesList.map((srv) => {
                    const isSelected = service === srv;
                    return (
                      <button
                        key={srv}
                        type="button"
                        onClick={() => setService(srv)}
                        className={`p-3 rounded-xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/70 text-blue-950 shadow-xs'
                            : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="text-xs font-bold leading-snug">{srv}</span>
                        {isSelected && (
                          <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary CTA */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-4 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 transition active:scale-[0.99] disabled:opacity-70 text-sm sm:text-base cursor-pointer"
              >
                {submitting ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Get Token Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {business.menu_or_info_url && (
                <a
                  href={business.menu_or_info_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition"
                >
                  <span>View Digital Menu / Info</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </form>
          )}

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-[11px] text-slate-400 font-medium">
              Powered by <span className="text-slate-900 font-bold">Qnext</span> • Zero waiting in physical lines
            </p>
          </div>
        </div>
      </div>
      </main>
    </div>
  );
}
