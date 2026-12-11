/**
 * Compute the current business date (YYYY-MM-DD) in the business's configured
 * IANA timezone and configurable daily reset time (HH:MM, 24-hour).
 *
 * Example: if timezone is 'Asia/Kolkata' and resetTime is '06:00',
 * at 04:30 IST on 2026-12-11 the business date is still '2026-12-10'.
 * At 06:00 IST on 2026-12-11 the business date becomes '2026-12-11'.
 */
export function getBusinessDate(timezone = 'UTC', resetTime = '00:00', now = new Date()) {
  const safeTz = isValidTimeZone(timezone) ? timezone : 'UTC';
  const { hours: resetH, minutes: resetM } = parseResetTime(resetTime);

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const map = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  const hour = Number(map.hour === '24' ? '0' : map.hour);
  const minute = Number(map.minute);

  const currentMins = hour * 60 + minute;
  const resetMins = resetH * 60 + resetM;

  // Use UTC Date arithmetic on the calendar date to avoid local-server DST issues
  const dateObj = new Date(Date.UTC(year, month - 1, day));
  if (currentMins < resetMins) {
    dateObj.setUTCDate(dateObj.getUTCDate() - 1);
  }

  return dateObj.toISOString().split('T')[0];
}

export function parseResetTime(resetTime) {
  if (typeof resetTime !== 'string') return { hours: 0, minutes: 0 };
  const match = /^(\d{1,2}):(\d{2})$/.exec(resetTime.trim());
  if (!match) return { hours: 0, minutes: 0 };
  const hours = Math.min(23, Math.max(0, Number(match[1])));
  const minutes = Math.min(59, Math.max(0, Number(match[2])));
  return { hours, minutes };
}

export function isValidTimeZone(tz) {
  if (!tz || typeof tz !== 'string') return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const COMMON_TIMEZONES = [
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'Asia/Kolkata', label: 'India (IST, Asia/Kolkata)' },
  { value: 'America/New_York', label: 'US Eastern (America/New_York)' },
  { value: 'America/Chicago', label: 'US Central (America/Chicago)' },
  { value: 'America/Denver', label: 'US Mountain (America/Denver)' },
  { value: 'America/Los_Angeles', label: 'US Pacific (America/Los_Angeles)' },
  { value: 'Europe/London', label: 'UK (Europe/London)' },
  { value: 'Europe/Berlin', label: 'Central Europe (Europe/Berlin)' },
  { value: 'Asia/Dubai', label: 'UAE (Asia/Dubai)' },
  { value: 'Asia/Singapore', label: 'Singapore (Asia/Singapore)' },
  { value: 'Australia/Sydney', label: 'Australia Eastern (Australia/Sydney)' },
];
