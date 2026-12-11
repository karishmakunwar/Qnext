'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { BarChart3, Users, CheckCircle2, Clock, CalendarDays, RefreshCw } from 'lucide-react';

export default function AnalyticsSection() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      if (!supabase) throw new Error('Database client unavailable');
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (!token) throw new Error('Session expired');

      const res = await fetch('/api/dashboard/analytics', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load analytics');
      setStats(data);
    } catch (err) {
      setError(err.message || 'Unable to load analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
        Loading queue analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-8 text-center text-sm text-red-600">
        {error}
      </div>
    );
  }

  const cards = [
    {
      label: 'Today',
      value: stats?.dailyCount ?? 0,
      sub: `Business date: ${stats?.currentBusinessDate || '—'}`,
      icon: CalendarDays,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Last 7 Days',
      value: stats?.weeklyCount ?? 0,
      sub: 'Rolling 7-day customer count',
      icon: Users,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Last 30 Days',
      value: stats?.monthlyCount ?? 0,
      sub: 'Rolling 30-day customer count',
      icon: BarChart3,
      color: 'text-violet-600 bg-violet-50',
    },
    {
      label: 'Total Served',
      value: stats?.totalServed ?? 0,
      sub:
        stats?.completionRate !== null && stats?.completionRate !== undefined
          ? `${stats.completionRate}% completion rate`
          : 'No completed tokens yet',
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Avg Wait Time',
      value:
        stats?.avgWaitMinutes !== null && stats?.avgWaitMinutes !== undefined
          ? `${stats.avgWaitMinutes}m`
          : '—',
      sub:
        stats?.avgWaitMinutes !== null && stats?.avgWaitMinutes !== undefined
          ? 'Measured from join to serving'
          : 'Appears once tokens are served',
      icon: Clock,
      color: 'text-amber-600 bg-amber-50',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-950">Queue Analytics</h2>
          <p className="text-xs text-slate-500">
            Real-time metrics calculated from your actual queue records.
          </p>
        </div>
        <button
          type="button"
          onClick={loadAnalytics}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {card.label}
                </p>
                <p className="text-3xl font-black text-slate-950 mt-1">{card.value}</p>
                <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
