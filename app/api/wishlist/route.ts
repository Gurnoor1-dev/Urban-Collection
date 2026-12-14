import { NextResponse, type NextRequest } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { wishlistItems, products, productVariants } from '@/db/schema';
import { getCurrentUser } from '@/lib/session';
import { apiError, sameOrigin } from '@/lib/http';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const current = await getCurrentUser();
    if (!current) return NextResponse.json({ error: 'Sign in to view your wishlist.' }, { status: 401 });
    const rows = await db
      .select({ item: wishlistItems, product: products })
      .from(wishlistItems)
      .innerJoin(products, eq(wishlistItems.productId, products.id))
      .where(eq(wishlistItems.userId, current.profile.userId))
      .orderBy(desc(wishlistItems.createdAt));
    const items = await Promise.all(
      rows.map(async (r) => ({
        id: r.item.id,
        createdAt: r.item.createdAt,
        product: { ...r.product, variants: await db.select().from(productVariants).where(eq(productVariants.productId, r.product.id)) },
      }))
    );
    return NextResponse.json({ items });
  } catch (e) {
    return apiError(e);
  }
}

const addSchema = z.object({ productId: z.string().uuid() });

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  try {
    const current = await getCurrentUser();
    if (!current) return NextResponse.json({ error: 'Sign in to save items to your wishlist.' }, { status: 401 });
    const parsed = addSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid product.' }, { status: 400 });
    const [created] = await db
      .insert(wishlistItems)
      .values({ userId: current.profile.userId, productId: parsed.data.productId })
      .onConflictDoNothing()
      .returning();
    return NextResponse.json({ item: created ?? null }, { status: 201 });
  } catch (e) {
    return apiError(e);
  }
}
