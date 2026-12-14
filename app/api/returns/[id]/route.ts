import { NextResponse, type NextRequest } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { returnRequests } from '@/db/schema';
import { getCurrentUser } from '@/lib/session';
import { apiError, sameOrigin } from '@/lib/http';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  try {
    const current = await getCurrentUser();
    if (!current) return NextResponse.json({ error: 'Sign in to manage your returns.' }, { status: 401 });
    const body = await request.json().catch(() => null);
    if (!body || body.action !== 'cancel') return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
    const { id } = await params;
    const [existing] = await db.select().from(returnRequests).where(and(eq(returnRequests.id, id), eq(returnRequests.userId, current.profile.userId))).limit(1);
    if (!existing) return NextResponse.json({ error: 'Return request not found.' }, { status: 404 });
    if (existing.status !== 'requested') return NextResponse.json({ error: 'This request can no longer be cancelled.' }, { status: 409 });
    const [updated] = await db
      .update(returnRequests)
      .set({ status: 'cancelled', updatedAt: new Date() })
      .where(eq(returnRequests.id, id))
      .returning();
    return NextResponse.json({ return: updated });
  } catch (e) {
    return apiError(e);
  }
}
