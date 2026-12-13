const SECRET_KEY = process.env.TURNSTILE_SECRET_KEY || '';
const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export function isTurnstileEnabled() {
  return Boolean(SECRET_KEY);
}

/**
 * Verify a Cloudflare Turnstile token server-side.
 * Returns { success: true, skipped: true } when Turnstile is not configured.
 * Fails open on network errors so a Cloudflare outage cannot block the queue,
 * but fails closed on a token that Cloudflare explicitly rejects.
 */
export async function verifyTurnstileToken(token, remoteIp) {
  if (!SECRET_KEY) return { success: true, skipped: true };

  if (typeof token !== 'string' || !token.trim() || token.length > 4096) {
    return { success: false, reason: 'missing_token' };
  }

  const form = new URLSearchParams();
  form.set('secret', SECRET_KEY);
  form.set('response', token.trim());
  if (remoteIp && remoteIp !== 'unknown') form.set('remoteip', remoteIp);

  try {
    const res = await fetch(VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
      cache: 'no-store',
    });

    const data = await res.json();
    if (data?.success) return { success: true };

    return {
      success: false,
      reason: 'verification_failed',
      errorCodes: data?.['error-codes'] || [],
    };
  } catch (err) {
    console.error('Turnstile verification failed (network), allowing request:', err?.message || err);
    return { success: true, skipped: true, networkError: true };
  }
}
