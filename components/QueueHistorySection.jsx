'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import {
  History,
  Search,
  Trash2,
  Calendar,
  Filter,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';

export default function QueueHistorySection() {
  const [records, setRecords] = useState([]);
  const [dailySummary, setDailySummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showMobileDate, setShowMobileDate] = useState(false);
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const getAccessToken = async () => {
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data?.session?.access_token || null;
  };

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = await getAccessToken();
      if (!token) throw new Error('Session expired. Please sign in again.');

      const params = new URLSearchParams();
      if (dateFilter) params.set('date', dateFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await fetch(`/api/dashboard/history?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load history');

      setRecords(data.records || []);
      setDailySummary(data.dailySummary || []);
      setSelectedIds([]);
    } catch (err) {
      setError(err.message || 'Unable to load queue history.');
    } finally {
      setLoading(false);
    }
  }, [dateFilter, statusFilter, search]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    try {
      setDeleting(true);
      const token = await getAccessToken();
      if (!token) return toast.error('Session expired');

      const res = await fetch('/api/dashboard/history', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ tokenIds: selectedIds }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');

      toast.success(`Deleted ${data.deletedCount} historical record(s)`);
      setConfirmDeleteOpen(false);
      await fetchHistory();
    } catch (err) {
      toast.error(err.message || 'Could not delete records');
    } finally {
      setDeleting(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === records.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(records.map((r) => r.id));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      {/* Daily Summary Pills */}
      {dailySummary.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Daily Customer Totals
          </p>
          <div className="flex flex-wrap gap-2">
            {dailySummary.slice(0, 14).map((day) => (
              <button
                key={day.date}
                type="button"
                onClick={() => setDateFilter(dateFilter === day.date ? '' : day.date)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  dateFilter === day.date
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {day.date} — {day.count} {day.count === 1 ? 'customer' : 'customers'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filters & Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-xs space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search token # or name..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Desktop inline date & status */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="skipped">Skipped</option>
              <option value="waiting">Waiting</option>
              <option value="serving">Serving</option>
            </select>
          </div>

          {/* Mobile compact icon buttons for Date & Status Filter */}
          <button
            type="button"
            onClick={() => {
              setShowMobileDate((prev) => !prev);
              setShowMobileFilter(false);
            }}
            className={`sm:hidden p-2 rounded-xl border transition shrink-0 ${
              dateFilter || showMobileDate
                ? 'bg-blue-50 border-blue-200 text-blue-600'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
            title="Filter by date"
            aria-label="Filter by date"
          >
            <Calendar className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowMobileFilter((prev) => !prev);
              setShowMobileDate(false);
            }}
            className={`sm:hidden p-2 rounded-xl border transition shrink-0 ${
              statusFilter !== 'all' || showMobileFilter
                ? 'bg-blue-50 border-blue-200 text-blue-600'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
            title="Filter by status"
            aria-label="Filter by status"
          >
            <Filter className="w-4 h-4" />
          </button>

          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Delete</span> ({selectedIds.length})
            </button>
          )}

          <button
            type="button"
            onClick={fetchHistory}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition shrink-0"
            title="Refresh history"
            aria-label="Refresh history"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Mobile expandable Date Picker */}
        {showMobileDate && (
          <div className="sm:hidden flex items-center gap-2 pt-1">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="flex-1 px-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
              >
                Clear
              </button>
            )}
          </div>
        )}

        {/* Mobile expandable Status Filter */}
        {showMobileFilter && (
          <div className="sm:hidden flex flex-wrap gap-1.5 pt-1">
            {['all', 'completed', 'skipped', 'waiting', 'serving'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize border transition ${
                  statusFilter === st
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {st === 'all' ? 'All' : st}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Table / Empty / Error */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading queue history...</div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-red-600 flex flex-col items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center">
            <History className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No historical records found</p>
            <p className="text-xs text-slate-500 mt-1">
              Previous days&apos; tokens will appear here automatically once a new business day starts.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 w-10">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === records.length && records.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-slate-300"
                    />
                  </th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Token</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(r.id)}
                        onChange={() => toggleSelectOne(r.id)}
                        className="rounded border-slate-300"
                      />
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-slate-600 whitespace-nowrap">
                      {r.business_date || '—'}
                    </td>
                    <td className="py-3 px-4 font-black text-slate-900">#{r.token_number}</td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {r.customer_name || <span className="text-slate-400 italic">Guest</span>}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">{r.service_type || 'General Service'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                          r.status === 'completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : r.status === 'skipped'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {r.status === 'completed' && <CheckCircle2 className="w-3 h-3" />}
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      {confirmDeleteOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <h3 className="text-lg font-black text-slate-950">Delete Historical Records?</h3>
            <p className="text-sm text-slate-600 mt-2">
              You are about to permanently delete <strong>{selectedIds.length}</strong> historical
              token record(s). This action cannot be undone and will not affect your active live queue.
            </p>
            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                disabled={deleting}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteSelected}
                disabled={deleting}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
