import { NextResponse } from 'next/server';
import { authenticateOwnerRequest } from '@/lib/serverAuth';
import { getCreditPackById } from '@/lib/billingPacks';

/**
 * Create a Razorpay order for the authenticated business owner.
 * Prices and credit amounts are strictly resolved server-side from CREDIT_PACKS.
 */
export async function POST(request) {
  try {
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: 'Payments are not configured yet. Add Razorpay keys in .env.local.' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const pack = getCreditPackById(body?.packId);
    if (!pack) {
      return NextResponse.json({ error: 'Invalid credit pack selected.' }, { status: 400 });
    }

    const { business, error } = await authenticateOwnerRequest(request, body?.businessId || null);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    const authToken = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const receipt = `qnext_${business.id.slice(0, 8)}_${Date.now()}`;

    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: pack.amountPaise,
        currency: 'INR',
        receipt,
        notes: {
          business_id: business.id,
          pack_id: pack.id,
          credits: String(pack.credits),
        },
      }),
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok || !rzpData?.id) {
      console.error('Razorpay order creation failed:', rzpData);
      return NextResponse.json(
        { error: 'Could not initialize payment order. Please try again.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      orderId: rzpData.id,
      amountPaise: rzpData.amount,
      currency: rzpData.currency,
      keyId,
      pack,
    });
  } catch (err) {
    console.error('POST /api/billing/create-order error:', err);
    return NextResponse.json(
      { error: 'Failed to create payment order.' },
      { status: 500 }
    );
  }
}
