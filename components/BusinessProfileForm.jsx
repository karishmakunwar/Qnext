'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { COMMON_TIMEZONES } from '@/lib/businessDate';
import {
  BUSINESS_CATEGORIES,
  checkSlugAvailability,
  createOwnerBusinessAndQueue,
  isPresetCategory,
  slugifyBusinessName,
  getDefaultServicesForCategory,
  normalizeServicesList,
  sanitizeExternalUrl,
} from '@/lib/businessConfig';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  Clock,
  Link2,
  Plus,
  Save,
  Scissors,
  Stethoscope,
  Utensils,
  Wrench,
  X,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

const CATEGORY_ICONS = {
  salon: Scissors,
  clinic: Stethoscope,
  cafe: Utensils,
  service: Wrench,
  other: Briefcase,
};

/**
 * Shared business setup and settings form used by both /onboarding and /dashboard/settings.
 */
export default function BusinessProfileForm({ mode = 'create', user, initialBusiness = null }) {
  const router = useRouter();
  const isEdit = mode === 'edit';

  const initialRawCat = initialBusiness?.category || 'salon';
  const initialIsPreset = isPresetCategory(initialRawCat);

  const [name, setName] = useState(initialBusiness?.name || '');
  const [slug, setSlug] = useState(initialBusiness?.slug || '');
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [category, setCategory] = useState(initialIsPreset ? initialRawCat : 'other');
  const [customCategory, setCustomCategory] = useState(
    !initialIsPreset && initialRawCat !== 'other' ? initialRawCat : ''
  );
  const [avgWaitMins, setAvgWaitMins] = useState(initialBusiness?.avg_wait_mins || 15);
  const [timezone, setTimezone] = useState(initialBusiness?.timezone || 'UTC');
  const [resetTime, setResetTime] = useState(initialBusiness?.reset_time || '00:00');
  const [retentionDays, setRetentionDays] = useState(
    initialBusiness?.retention_days ? String(initialBusiness.retention_days) : ''
  );
  const [services, setServices] = useState(
    initialBusiness?.services
      ? normalizeServicesList(initialBusiness.services)
      : getDefaultServicesForCategory('salon')
  );
  const [servicesTouched, setServicesTouched] = useState(isEdit);
  const [newService, setNewService] = useState('');
  const [menuUrl, setMenuUrl] = useState(initialBusiness?.menu_or_info_url || '');

  const [slugStatus, setSlugStatus] = useState('idle'); // idle | checking | available | taken | invalid
  const [submitting, setSubmitting] = useState(false);

  // Auto-generate slug while creating until user edits it manually
  const handleNameChange = (value) => {
    setName(value);
    if (!slugTouched) {
      setSlug(slugifyBusinessName(value));
    }
  };

  const handleCategoryChange = (catId) => {
    setCategory(catId);
    const catMeta = BUSINESS_CATEGORIES.find((c) => c.id === catId);
    if (!servicesTouched && catMeta) {
      setServices([...catMeta.defaultServices]);
      setAvgWaitMins(catMeta.defaultWaitMins);
    }
  };

  // Live debounced slug availability check
  useEffect(() => {
    const cleanSlug = slugifyBusinessName(slug);
    if (!cleanSlug || cleanSlug.length < 3) {
      setSlugStatus(cleanSlug.length > 0 ? 'invalid' : 'idle');
      return;
    }

    if (isEdit && initialBusiness?.slug === cleanSlug) {
      setSlugStatus('available');
      return;
    }

    let cancelled = false;
    setSlugStatus('checking');

    const timer = setTimeout(async () => {
      const status = await checkSlugAvailability(
        cleanSlug,
        isEdit ? initialBusiness?.id : null
      );
      if (!cancelled) setSlugStatus(status);
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [slug, isEdit, initialBusiness?.id, initialBusiness?.slug]);

  const handleAddService = () => {
    const trimmed = newService.trim();
    if (!trimmed) return;
    if (services.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      return toast.info('This option is already in your list.');
    }
    setServicesTouched(true);
    setServices((prev) => [...prev, trimmed]);
    setNewService('');
  };

  const handleRemoveService = (target) => {
    if (services.length <= 1) {
      return toast.error('Keep at least 1 service or queue option.');
    }
    setServicesTouched(true);
    setServices((prev) => prev.filter((item) => item !== target));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supabase) return toast.error('Database client is not configured.');

    const cleanName = name.trim();
    const cleanSlug = slugifyBusinessName(slug);

    if (!cleanName) return toast.error('Please enter your business name');
    if (!cleanSlug || cleanSlug.length < 3) {
      return toast.error('Queue link handle must be at least 3 characters');
    }
    if (slugStatus === 'taken') {
      return toast.error('This queue link is already taken. Please try another.');
    }
    if (slugStatus === 'invalid') {
      return toast.error('Please choose a valid queue link (at least 3 chars, not reserved).');
    }

    const parsedWait = Math.max(1, Math.min(180, Number(avgWaitMins) || 15));
    const trimmedMenuInput = menuUrl.trim();
    const cleanMenuUrl = trimmedMenuInput ? sanitizeExternalUrl(trimmedMenuInput) : null;
    if (trimmedMenuInput && !cleanMenuUrl) {
      return toast.error('Menu / Website link must start with http:// or https://');
    }

    const resolvedCategory =
      category === 'other' && customCategory.trim()
        ? customCategory.trim()
        : category;

    try {
      setSubmitting(true);

      if (isEdit && initialBusiness?.id) {
        const { error } = await supabase
          .from('businesses')
          .update({
            name: cleanName,
            slug: cleanSlug,
            category: resolvedCategory,
            avg_wait_mins: parsedWait,
            services,
            menu_or_info_url: cleanMenuUrl,
          })
          .eq('id', initialBusiness.id);

        if (error) throw error;
        toast.success('Business settings updated!');
        router.push('/dashboard');
      } else {
        if (!user?.id) return toast.error('Please sign in again.');

        await createOwnerBusinessAndQueue({
          userId: user.id,
          name: cleanName,
          slug: cleanSlug,
          category,
          customCategory,
          avgWaitMins: parsedWait,
          services,
          menuUrl: cleanMenuUrl,
        });

        toast.success('Your QR queue is live!');
        router.push('/dashboard/qr?welcome=1');
      }
    } catch (err) {
      console.error(err);
      if (err?.code === '23505') {
        toast.error('This queue link is already taken. Choose another handle.');
      } else {
        toast.error(err?.message || 'Could not save business details.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Business Name */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
          Business Name *
        </label>
        <div className="relative">
          <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            required
            placeholder="e.g. Royal Hair Salon"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
          />
        </div>
      </div>

      {/* Unique Queue URL Slug */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
            Unique Queue URL *
          </label>
          {slugStatus === 'checking' && (
            <span className="text-[11px] font-semibold text-slate-400">Checking availability...</span>
          )}
          {slugStatus === 'available' && (
            <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Available
            </span>
          )}
          {slugStatus === 'taken' && (
            <span className="text-[11px] font-bold text-rose-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> Already taken
            </span>
          )}
          {slugStatus === 'invalid' && (
            <span className="text-[11px] font-semibold text-amber-600">Minimum 3 characters</span>
          )}
        </div>

        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl overflow-hidden focus-within:bg-white focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-600/10 transition">
          <span className="pl-3.5 pr-1 text-xs font-semibold text-slate-400 select-none shrink-0">
            /q/
          </span>
          <input
            type="text"
            required
            placeholder="royal-hair-salon"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
            }}
            className="w-full pr-4 py-3 bg-transparent text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>
        <p className="text-[11px] text-slate-500 mt-1">
          Customers will open this link when they scan your counter QR code.
        </p>
      </div>

      {/* Category Selector */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
          Business Type
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {BUSINESS_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] || Building2;
            const isSelected = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`p-3.5 rounded-2xl border text-left transition flex items-start gap-3 cursor-pointer ${
                  cat.id === 'other' ? 'sm:col-span-2' : ''
                } ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 shadow-xs'
                    : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className={`text-xs font-extrabold ${isSelected ? 'text-blue-950' : 'text-slate-900'}`}>
                    {cat.label}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{cat.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        {category === 'other' && (
          <div className="mt-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Specify Business Category (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Dental Clinic, Tailor, Coaching Center"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 transition"
            />
          </div>
        )}
      </div>

      {/* Avg Wait Time + Menu/Info URL */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Avg Wait Per Turn (Mins)
          </label>
          <div className="relative">
            <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="number"
              min={1}
              max={180}
              required
              value={avgWaitMins}
              onChange={(e) => setAvgWaitMins(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Menu / Website Link (Optional)
          </label>
          <div className="relative">
            <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="url"
              placeholder="https://yourmenu.com"
              value={menuUrl}
              onChange={(e) => setMenuUrl(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 transition"
            />
          </div>
        </div>
      </div>

      {/* Services / Options Chips Editor */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
          Services / Queue Options Shown to Customers
        </label>

        <div className="flex flex-wrap gap-2 mb-3">
          {services.map((service) => (
            <span
              key={service}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-100 text-xs font-bold"
            >
              <span>{service}</span>
              <button
                type="button"
                onClick={() => handleRemoveService(service)}
                aria-label={`Remove ${service}`}
                className="text-blue-500 hover:text-rose-600 transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Add service or party size (e.g. Facial, Table for 6)"
            value={newService}
            onChange={(e) => setNewService(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddService();
              }
            }}
            className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 transition"
          />
          <button
            type="button"
            onClick={handleAddService}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting || slugStatus === 'taken'}
        className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition active:scale-[0.99] disabled:opacity-60 cursor-pointer"
      >
        {submitting ? (
          <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : isEdit ? (
          <>
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </>
        ) : (
          <>
            <span>Create My Queue & Generate QR</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </form>
  );
}
