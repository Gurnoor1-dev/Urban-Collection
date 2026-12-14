import { NextResponse, type NextRequest } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { addresses } from '@/db/schema';
import { addressUpdateSchema } from '@/lib/validation';
import { getCurrentUser } from '@/lib/session';
import { apiError, sameOrigin } from '@/lib/http';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  try {
    const current = await getCurrentUser();
    if (!current) return NextResponse.json({ error: 'Sign in to manage your addresses.' }, { status: 401 });
    const { id } = await params;
    const parsed = addressUpdateSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Please check the address details.' }, { status: 400 });

    const updated = await db.transaction(async (tx) => {
      const [owned] = await tx.select({ id: addresses.id }).from(addresses).where(and(eq(addresses.id, id), eq(addresses.userId, current.profile.userId))).limit(1);
      if (!owned) return null;
      if (parsed.data.isDefault === true) {
        await tx.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, current.profile.userId));
      }
      const [row] = await tx
        .update(addresses)
        .set({ ...parsed.data, updatedAt: new Date() })
        .where(eq(addresses.id, id))
        .returning();
      return row;
    });

    if (!updated) return NextResponse.json({ error: 'Address not found.' }, { status: 404 });
    return NextResponse.json({ address: updated });
  } catch (e) {
    return apiError(e);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  try {
    const current = await getCurrentUser();
    if (!current) return NextResponse.json({ error: 'Sign in to manage your addresses.' }, { status: 401 });
    const { id } = await params;
    const [deleted] = await db
      .delete(addresses)
      .where(and(eq(addresses.id, id), eq(addresses.userId, current.profile.userId)))
      .returning({ id: addresses.id, isDefault: addresses.isDefault, userId: addresses.userId });
    if (!deleted) return NextResponse.json({ error: 'Address not found.' }, { status: 404 });
    if (deleted.isDefault) {
      const [next] = await db.select({ id: addresses.id }).from(addresses).where(eq(addresses.userId, current.profile.userId)).limit(1);
      if (next) await db.update(addresses).set({ isDefault: true }).where(eq(addresses.id, next.id));
    }
    return NextResponse.json({ success: true });
  } catch (e) {
    return apiError(e);
  }
}
