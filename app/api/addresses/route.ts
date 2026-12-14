import { NextResponse, type NextRequest } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { addresses } from '@/db/schema';
import { addressSchema } from '@/lib/validation';
import { getCurrentUser } from '@/lib/session';
import { apiError, sameOrigin } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const current = await getCurrentUser();
    if (!current) return NextResponse.json({ error: 'Sign in to view your addresses.' }, { status: 401 });
    const rows = await db
      .select()
      .from(addresses)
      .where(eq(addresses.userId, current.profile.userId))
      .orderBy(desc(addresses.isDefault), desc(addresses.createdAt));
    return NextResponse.json({ addresses: rows });
  } catch (e) {
    return apiError(e);
  }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  try {
    const current = await getCurrentUser();
    if (!current) return NextResponse.json({ error: 'Sign in to save an address.' }, { status: 401 });
    const parsed = addressSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Please check the address details.' }, { status: 400 });

    const created = await db.transaction(async (tx) => {
      const existing = await tx.select({ id: addresses.id }).from(addresses).where(eq(addresses.userId, current.profile.userId)).limit(1);
      const makeDefault = parsed.data.isDefault || existing.length === 0;
      if (makeDefault) {
        await tx.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, current.profile.userId));
      }
      const [row] = await tx
        .insert(addresses)
        .values({ ...parsed.data, userId: current.profile.userId, isDefault: makeDefault })
        .returning();
      return row;
    });

    return NextResponse.json({ address: created }, { status: 201 });
  } catch (e) {
    return apiError(e);
  }
}
