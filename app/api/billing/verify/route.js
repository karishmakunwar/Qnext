import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { authenticateOwnerRequest } from '@/lib/serverAuth';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getCreditPackById } from '@/lib/billingPacks';

/**
 * Verify Razorpay HMAC-SHA256 payment signature + server-fetched order notes,
 * then atomically credit the business balance (idempotent on payment_id).
 */
export async function POST(request) {
  try {
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: 'Payments are not configured on the server.' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const orderId = (body?.razorpay_order_id || '').trim();
    const paymentId = (body?.razorpay_payment_id || '').trim();
    const signature = (body?.razorpay_signature || '').trim();
    const pack = getCreditPackById(body?.packId);

    if (!orderId || !paymentId || !signature || !pack) {
      return NextResponse.json({ error: 'Missing payment verification details.' }, { status: 400 });
    }

    const { business, error } = await authenticateOwnerRequest(request, body?.businessId || null);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    // 1. Verify HMAC-SHA256 signature with constant-time comparison
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expectedSignature, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ error: 'Invalid payment signature.' }, { status: 400 });
    }

    // 2. Verify order details directly from Razorpay so a lower-tier order cannot be replayed for a higher pack
    const authToken = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const orderRes = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, {
      headers: { Authorization: `Basic ${authToken}` },
    });
    const orderData = await orderRes.json();

    if (
      !orderRes.ok ||
      orderData?.amount !== pack.amountPaise ||
      orderData?.notes?.business_id !== business.id ||
      orderData?.notes?.pack_id !== pack.id
    ) {
      return NextResponse.json(
        { error: 'Payment order mismatch detected.' },
        { status: 400 }
      );
    }

    // 3. Atomically and idempotently add credits
    const { data: newBalance, error: rpcErr } = await supabaseAdmin.rpc('add_business_credits', {
      p_business_id: business.id,
      p_amount: pack.credits,
      p_payment_id: paymentId,
      p_note: `${pack.name} (₹${pack.priceInr})`,
    });

    if (rpcErr) {
      console.error('add_business_credits RPC error:', rpcErr);
      return NextResponse.json(
        { error: 'Payment verified, but credit update failed. Please contact support.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      addedCredits: pack.credits,
      creditsBalance: newBalance,
    });
  } catch (err) {
    console.error('POST /api/billing/verify error:', err);
    return NextResponse.json(
      { error: 'Could not verify payment.' },
      { status: 500 }
    );
  }
}
