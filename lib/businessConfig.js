import { supabase } from '@/lib/supabase';

/**
 * Shared business categories, default service lists, and slug formatting helpers.
 */

export const BUSINESS_CATEGORIES = [
  {
    id: 'salon',
    label: 'Salon & Spa',
    subtitle: 'Haircuts, grooming, facials & beauty',
    defaultWaitMins: 15,
    defaultServices: [
      'Haircut & Styling',
      'Beard Grooming',
      'Hair Spa & Wash',
      'Full Makeover Combo',
    ],
  },
  {
    id: 'clinic',
    label: 'Diagnostic Lab & Clinic',
    subtitle: 'Consultations, blood tests & reports',
    defaultWaitMins: 10,
    defaultServices: [
      'Doctor Consultation',
      'Blood Sample / Lab Test',
      'X-Ray / Ultrasound',
      'Report Collection',
    ],
  },
  {
    id: 'cafe',
    label: 'Cafe & Restaurant',
    subtitle: 'Table reservations & pickup orders',
    defaultWaitMins: 15,
    defaultServices: [
      'Table for 2',
      'Table for 4',
      'Family Table (6+)',
      'Takeaway Pickup',
    ],
  },
  {
    id: 'service',
    label: 'Service Center',
    subtitle: 'Repairs, drop-offs & billing counters',
    defaultWaitMins: 12,
    defaultServices: [
      'Device Drop-Off',
      'Express Repair',
      'Warranty Claim',
      'Pickup & Billing',
    ],
  },
  {
    id: 'other',
    label: 'Other Business',
    subtitle: 'Retail, coaching, office or custom',
    defaultWaitMins: 15,
    defaultServices: [
      'General Visit',
      'Consultation',
      'Appointment',
      'Billing / Pickup',
    ],
  },
];

export const PENDING_BUSINESS_STORAGE_KEY = 'qnext_pending_business';

const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'auth',
  'dashboard',
  'login',
  'logout',
  'onboarding',
  'privacy',
  'qnext',
  'settings',
  'signup',
  'support',
]);

/**
 * Allow only http:// or https:// external URLs (prevents javascript: / data: XSS).
 */
export function sanitizeExternalUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Check if a stored category ID belongs to one of the 4 preset non-other categories.
 */
export function isPresetCategory(categoryValue) {
  return ['salon', 'clinic', 'cafe', 'service'].includes(categoryValue);
}

/**
 * Convert any business name into a URL-safe lowercase slug.
 */
export function slugifyBusinessName(value) {
  return (value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Return default services array for a given business category ID.
 */
export function getDefaultServicesForCategory(categoryId) {
  const match = BUSINESS_CATEGORIES.find((cat) => cat.id === categoryId);
  return match ? [...match.defaultServices] : [...BUSINESS_CATEGORIES[4].defaultServices];
}

/**
 * Return default wait time (minutes) for a given business category ID.
 */
export function getDefaultWaitForCategory(categoryId) {
  const match = BUSINESS_CATEGORIES.find((cat) => cat.id === categoryId);
  return match ? match.defaultWaitMins : 15;
}

/**
 * Normalize the services JSON column from Supabase into a clean array of strings.
 */
export function normalizeServicesList(services) {
  if (!Array.isArray(services)) return ['General Service'];
  const cleaned = services
    .map((item) => (typeof item === 'string' ? item.trim() : item?.title || item?.name || ''))
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : ['General Service'];
}

/**
 * Check whether a business slug is available in Supabase.
 */
export async function checkSlugAvailability(slug, excludeBusinessId = null) {
  if (!supabase) return 'idle';
  const cleanSlug = slugifyBusinessName(slug);
  if (!cleanSlug || cleanSlug.length < 3 || RESERVED_SLUGS.has(cleanSlug)) {
    return cleanSlug.length > 0 ? 'invalid' : 'idle';
  }

  let query = supabase.from('businesses').select('id').eq('slug', cleanSlug);
  if (excludeBusinessId) {
    query = query.neq('id', excludeBusinessId);
  }

  const { data, error } = await query.maybeSingle();
  if (error) return 'idle';
  return data ? 'taken' : 'available';
}

/**
 * Automatically generate a unique slug from a business name, appending -2, -3, etc. if needed.
 */
export async function generateUniqueSlug(businessName) {
  let base = slugifyBusinessName(businessName);
  if (!base || base.length < 3) {
    base = `queue-${base || 'biz'}`;
  }

  if (!supabase) return base;

  const { data: existingRows } = await supabase
    .from('businesses')
    .select('slug')
    .like('slug', `${base}%`);

  const takenSet = new Set((existingRows || []).map((r) => r.slug));
  if (!takenSet.has(base)) return base;

  let counter = 2;
  while (counter < 1000) {
    const candidate = `${base}-${counter}`;
    if (!takenSet.has(candidate)) return candidate;
    counter++;
  }

  return `${base}-${Math.floor(1000 + Math.random() * 9000)}`;
}

/**
 * Create a new business row owned by `userId` and initialize today's active queue.
 */
export async function createOwnerBusinessAndQueue({
  userId,
  name,
  slug = null,
  category = 'salon',
  customCategory = '',
  avgWaitMins = null,
  services = null,
  menuUrl = null,
}) {
  if (!supabase || !userId) {
    throw new Error('Missing authenticated user.');
  }

  const cleanName = (name || '').trim();
  const resolvedSlug = slug
    ? slugifyBusinessName(slug)
    : await generateUniqueSlug(cleanName);

  const resolvedCategory =
    category === 'other' && customCategory.trim()
      ? customCategory.trim()
      : category || 'other';

  const resolvedWait =
    Math.max(1, Math.min(180, Number(avgWaitMins) || getDefaultWaitForCategory(category)));
  const resolvedServices =
    Array.isArray(services) && services.length > 0
      ? services
      : getDefaultServicesForCategory(category);

  const { data: createdBiz, error: bizErr } = await supabase
    .from('businesses')
    .insert({
      owner_id: userId,
      name: cleanName,
      slug: resolvedSlug,
      category: resolvedCategory,
      avg_wait_mins: resolvedWait,
      services: resolvedServices,
      menu_or_info_url: sanitizeExternalUrl(menuUrl),
      is_active: true,
    })
    .select()
    .single();

  if (bizErr) throw bizErr;

  const today = new Date().toISOString().split('T')[0];
  await supabase.from('queues').insert({
    business_id: createdBiz.id,
    date: today,
    current_token: 0,
    is_open: true,
  });

  return createdBiz;
}
