'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { requireOwnerSession } from '@/lib/auth';
import { CREDIT_PACKS } from '@/lib/billingPacks';
import {
  ArrowLeft,
  Coins,
  Check,
  Sparkles,
  ShieldCheck,
  History,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { toast } from 'sonner';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function BillingPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buyingPackId, setBuyingPackId] = useState(null);

  const loadTransactions = useCallback(async (businessId) => {
    if (!supabase || !businessId) return;
    const { data, error } = await supabase
      .from('credit_transactions')
      .select('id, amount, type, note, created_at')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false })
      .limit(25);

    if (!error && data) {
      setTransactions(data);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      const { user: currentUser, business: ownerBiz, redirected } = await requireOwnerSession(
        router,
        { requireBusiness: true }
      );

      if (!redirected && active && ownerBiz) {
        setUser(currentUser);
        setBusiness(ownerBiz);
        await loadTransactions(ownerBiz.id);
        setLoading(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [router, loadTransactions]);

  const handleBuyPack = async (pack) => {
    if (!business?.id || buyingPackId) return;

    try {
      setBuyingPackId(pack.id);

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) {
        toast.error('Please sign in again.');
        return;
      }

      const orderRes = await fetch('/api/billing/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          packId: pack.id,
          businessId: business.id,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData?.error || 'Could not start checkout.');
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error('Could not load Razorpay checkout. Check your internet connection.');
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: orderData.currency,
        name: 'Qnext',
        description: `${pack.name} — ${pack.credits} Queue Credits`,
        order_id: orderData.orderId,
        prefill: {
          email: user?.email || '',
        },
        theme: {
          color: '#2563EB',
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch('/api/billing/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${session.access_token}`,
              },
              body: JSON.stringify({
                ...response,
                packId: pack.id,
                businessId: business.id,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verifyData?.error || 'Payment verification failed.');
            }

            setBusiness((prev) =>
              prev ? { ...prev, credits_balance: verifyData.creditsBalance } : prev
            );
            await loadTransactions(business.id);
            toast.success(`${pack.credits} credits added to your counter!`);
          } catch (verifyErr) {
            toast.error(verifyErr?.message || 'Could not verify payment.');
          } finally {
            setBuyingPackId(null);
          }
        },
        modal: {
          ondismiss: () => setBuyingPackId(null),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        toast.error(resp?.error?.description || 'Payment failed. Please try again.');
        setBuyingPackId(null);
      });
      rzp.open();
    } catch (err) {
      toast.error(err?.message || 'Could not start payment.');
      setBuyingPackId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const balance = typeof business?.credits_balance === 'number' ? business.credits_balance : 50;

  return (
    <div className="min-h-screen bg-slate-100 py-6 sm:py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 bg-white px-3 sm:px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs transition shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="sm:hidden">Back</span>
            <span className="hidden sm:inline">Back to Dashboard</span>
          </Link>

          <span className="text-xs font-semibold text-slate-500 truncate">
            {business?.name}
          </span>
        </div>

        {/* Current Balance Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Available Token Credits
              </p>
              <div className="flex items-baseline gap-2.5 mt-0.5">
                <span className="text-3xl font-black text-slate-950 font-mono tabular-nums">
                  {balance > 0 ? balance : 0}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {balance > 0
                    ? 'credits (1 token = 1 credit)'
                    : balance > -10
                      ? `in grace buffer (${10 + balance}/10 left)`
                      : '0 credits left — recharge to resume'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1.5">
                Purchased credits never expire and include 10 automatic grace tokens during rush hours.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-3 py-2 rounded-xl shrink-0 self-start sm:self-center">
            <ShieldCheck className="w-4 h-4" />
            <span>UPI &amp; Cards via Razorpay</span>
          </div>
        </div>

        {/* Credit Packs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CREDIT_PACKS.map((pack) => {
            const isBuying = buyingPackId === pack.id;
            return (
              <div
                key={pack.id}
                className={`relative bg-white rounded-3xl p-6 border flex flex-col justify-between transition ${
                  pack.popular
                    ? 'border-blue-600 shadow-lg shadow-blue-500/10'
                    : 'border-slate-200 shadow-xs'
                }`}
              >
                {pack.popular && (
                  <span className="absolute -top-3 left-6 inline-flex items-center gap-1 bg-blue-600 text-white text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full">
                    <Sparkles className="w-3 h-3" />
                    Best Value
                  </span>
                )}

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {pack.name}
                  </p>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="text-3xl font-black text-slate-950">₹{pack.priceInr}</span>
                    <span className="text-xs font-semibold text-slate-400">one-time</span>
                  </div>
                  <p className="text-sm font-extrabold text-blue-600 mt-1">
                    {pack.credits.toLocaleString('en-IN')} Credits
                  </p>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    {pack.description}
                  </p>

                  <ul className="mt-4 space-y-2 text-xs text-slate-600">
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{pack.perTokenText}</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Credits never expire</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleBuyPack(pack)}
                  disabled={Boolean(buyingPackId)}
                  className={`w-full mt-6 py-3 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-60 ${
                    pack.popular
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                  }`}
                >
                  {isBuying ? 'Opening Checkout...' : `Buy ${pack.credits} Credits`}
                </button>
              </div>
            );
          })}
        </div>

        {/* Credit Transactions History */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-slate-500" />
              <h2 className="text-sm font-bold text-slate-900">Recent Credit Activity</h2>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">Last 25 entries</span>
          </div>

          {transactions.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No credit activity yet. Each new token or recharge will appear here.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {transactions.map((tx) => {
                const isCreditAdd = tx.amount > 0;
                return (
                  <div
                    key={tx.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isCreditAdd
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isCreditAdd ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 truncate">
                          {tx.note || tx.type}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {new Date(tx.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`font-mono font-extrabold tabular-nums shrink-0 ${
                        isCreditAdd ? 'text-emerald-600' : 'text-slate-700'
                      }`}
                    >
                      {isCreditAdd ? `+${tx.amount}` : tx.amount}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
