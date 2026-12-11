import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getBusinessDate } from '@/lib/businessDate';

export async function GET(request) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json({ error: 'Server database client is not configured.' }, { status: 500 });
    }

    const authHeader = request.headers.get('authorization') || '';
    const accessToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!accessToken) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { data: authData, error: authErr } = await supabaseAdmin.auth.getUser(accessToken);
    if (authErr || !authData?.user?.id) {
      return NextResponse.json({ error: 'Invalid or expired session.' }, { status: 401 });
    }

    let { data: business, error: bizErr } = await supabaseAdmin
      .from('businesses')
      .select('id, timezone, reset_time')
      .eq('owner_id', authData.user.id)
      .limit(1)
      .maybeSingle();

    if (bizErr?.code === '42703') {
      const fallback = await supabaseAdmin
        .from('businesses')
        .select('id')
        .eq('owner_id', authData.user.id)
        .limit(1)
        .maybeSingle();
      business = fallback.data;
      bizErr = fallback.error;
    }

    if (bizErr || !business) {
      return NextResponse.json({ error: 'Business not found.' }, { status: 404 });
    }

    const today = getBusinessDate(business.timezone || 'UTC', business.reset_time || '00:00');
    const todayDate = new Date(`${today}T00:00:00Z`);
    const weekAgo = new Date(todayDate);
    weekAgo.setUTCDate(weekAgo.getUTCDate() - 6);
    const monthAgo = new Date(todayDate);
    monthAgo.setUTCDate(monthAgo.getUTCDate() - 29);

    const weekAgoStr = weekAgo.toISOString().split('T')[0];
    const monthAgoStr = monthAgo.toISOString().split('T')[0];

    const { data: tokens, error } = await supabaseAdmin
      .from('tokens')
      .select('id, status, business_date, created_at, serving_at, completed_at')
      .eq('business_id', business.id);

    if (error) throw error;

    const all = tokens || [];
    let dailyCount = 0;
    let weeklyCount = 0;
    let monthlyCount = 0;
    let totalServed = 0;
    let totalSkipped = 0;
    let waitSumMins = 0;
    let waitSamples = 0;

    for (const t of all) {
      const d = t.business_date || (t.created_at ? t.created_at.split('T')[0] : null);
      if (d === today) dailyCount++;
      if (d && d >= weekAgoStr) weeklyCount++;
      if (d && d >= monthAgoStr) monthlyCount++;
      if (t.status === 'completed') totalServed++;
      if (t.status === 'skipped') totalSkipped++;

      if (t.serving_at && t.created_at) {
        const diff = (new Date(t.serving_at).getTime() - new Date(t.created_at).getTime()) / 60000;
        if (Number.isFinite(diff) && diff >= 0 && diff < 720) {
          waitSumMins += diff;
          waitSamples++;
        }
      }
    }

    const finishedCount = totalServed + totalSkipped;
    const completionRate = finishedCount > 0 ? Math.round((totalServed / finishedCount) * 100) : null;
    const avgWaitMinutes = waitSamples > 0 ? Math.round(waitSumMins / waitSamples) : null;

    return NextResponse.json({
      dailyCount,
      weeklyCount,
      monthlyCount,
      totalServed,
      totalTokens: all.length,
      completionRate,
      avgWaitMinutes,
      currentBusinessDate: today,
    });
  } catch (err) {
    console.error('GET /api/dashboard/analytics error:', err);
    return NextResponse.json({ error: 'Failed to load analytics.' }, { status: 500 });
  }
}
