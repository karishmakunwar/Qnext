import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getBusinessDate } from '@/lib/businessDate';

/**
 * Escape a value for CSV: quote it and neutralise spreadsheet formula injection
 * (`=`, `+`, `-`, `@`, tab, CR) by prefixing with a single quote.
 */
function csvCell(value, fallback = '') {
  let text = value === null || value === undefined ? fallback : String(value);
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

async function authenticateOwner(request) {
  if (!supabaseAdmin) {
    return { error: NextResponse.json({ error: 'Server database client is not configured.' }, { status: 500 }) };
  }
  const authHeader = request.headers.get('authorization') || '';
  const accessToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!accessToken) {
    return { error: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }) };
  }
  const { data: authData, error: authErr } = await supabaseAdmin.auth.getUser(accessToken);
  if (authErr || !authData?.user?.id) {
    return { error: NextResponse.json({ error: 'Invalid or expired session.' }, { status: 401 }) };
  }

  let { data: business, error: bizErr } = await supabaseAdmin
    .from('businesses')
    .select('id, owner_id, name, timezone, reset_time, retention_days')
    .eq('owner_id', authData.user.id)
    .limit(1)
    .maybeSingle();

  if (bizErr?.code === '42703') {
    const fallback = await supabaseAdmin
      .from('businesses')
      .select('id, owner_id, name')
      .eq('owner_id', authData.user.id)
      .limit(1)
      .maybeSingle();
    business = fallback.data;
    bizErr = fallback.error;
  }

  if (bizErr || !business) {
    return { error: NextResponse.json({ error: 'Business not found.' }, { status: 404 }) };
  }
  return { business };
}

export async function GET(request) {
  try {
    const auth = await authenticateOwner(request);
    if (auth.error) return auth.error;
    const { business } = auth;

    const { searchParams } = new URL(request.url);
    const dateFilter = (searchParams.get('date') || '').trim();
    const statusFilter = (searchParams.get('status') || 'all').trim();
    const search = (searchParams.get('search') || '').trim();
    const exportType = (searchParams.get('export') || '').trim();

    const today = getBusinessDate(business.timezone || 'UTC', business.reset_time || '00:00');

    let query = supabaseAdmin
      .from('tokens')
      .select('id, token_number, customer_name, service_type, status, business_date, created_at, serving_at, completed_at, skipped_at')
      .eq('business_id', business.id)
      .lt('business_date', today)
      .order('business_date', { ascending: false })
      .order('token_number', { ascending: true })
      .limit(500);

    if (dateFilter) {
      query = query.eq('business_date', dateFilter);
    }
    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }
    if (search) {
      const numericSearch = Number(search.replace(/^#/, ''));
      if (Number.isInteger(numericSearch) && numericSearch > 0) {
        query = query.eq('token_number', numericSearch);
      } else {
        query = query.ilike('customer_name', `%${search}%`);
      }
    }

    const { data: records, error } = await query;
    if (error) throw error;

    // Build daily summary counts from historical records
    const summaryMap = new Map();
    for (const row of records || []) {
      const d = row.business_date || (row.created_at ? row.created_at.split('T')[0] : 'Unknown');
      summaryMap.set(d, (summaryMap.get(d) || 0) + 1);
    }
    const dailySummary = Array.from(summaryMap.entries()).map(([date, count]) => ({ date, count }));

    if (exportType === 'csv') {
      const header = ['Date', 'Token Number', 'Customer', 'Service', 'Status', 'Created At'];
      const lines = [header.map((h) => csvCell(h)).join(',')];
      for (const r of records || []) {
        const cols = [
          csvCell(r.business_date),
          csvCell(r.token_number),
          csvCell(r.customer_name, 'Guest'),
          csvCell(r.service_type, 'General Service'),
          csvCell(r.status),
          csvCell(r.created_at),
        ];
        lines.push(cols.join(','));
      }
      return new NextResponse(lines.join('\n'), {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="qnext-history-${today}.csv"`,
        },
      });
    }

    return NextResponse.json({
      records: records || [],
      dailySummary,
      currentBusinessDate: today,
    });
  } catch (err) {
    console.error('GET /api/dashboard/history error:', err);
    return NextResponse.json({ error: 'Failed to load queue history.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const auth = await authenticateOwner(request);
    if (auth.error) return auth.error;
    const { business } = auth;

    const body = await request.json();
    const tokenIds = Array.isArray(body?.tokenIds) ? body.tokenIds.filter(Boolean) : [];
    if (tokenIds.length === 0) {
      return NextResponse.json({ error: 'No records selected for deletion.' }, { status: 400 });
    }

    const today = getBusinessDate(business.timezone || 'UTC', business.reset_time || '00:00');

    // Only delete historical records (strictly before today's business_date) owned by this business
    const { data: deleted, error } = await supabaseAdmin
      .from('tokens')
      .delete()
      .eq('business_id', business.id)
      .lt('business_date', today)
      .in('id', tokenIds)
      .select('id');

    if (error) throw error;

    return NextResponse.json({ deletedCount: deleted?.length || 0 });
  } catch (err) {
    console.error('DELETE /api/dashboard/history error:', err);
    return NextResponse.json({ error: 'Failed to delete historical records.' }, { status: 500 });
  }
}
