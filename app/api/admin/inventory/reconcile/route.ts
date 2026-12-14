import { NextResponse, type NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/session';
import { getAuth } from '@/lib/auth';
import { sameOrigin } from '@/lib/http';

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }

  try {
    await requireAdmin();
    const url = process.env.NEON_STOREOPS_URL;
    if (!url) {
      return NextResponse.json(
        { error: 'Neon Store Operations Function is not configured yet.' },
        { status: 503 },
      );
    }

    const tokenResult = await getAuth().token() as { data?: { token?: string } };
    const token = tokenResult.data?.token;
    if (!token) {
      return NextResponse.json({ error: 'Could not issue an admin session token.' }, { status: 401 });
    }

    const response = await fetch(`${url.replace(/\/$/, '')}/inventory/release-expired`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    const result = await response.json();
    return NextResponse.json(result, { status: response.status });
  } catch {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }
}
