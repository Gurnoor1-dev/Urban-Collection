import { NextResponse, type NextRequest } from 'next/server';
import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { reviews, orderItems, orders } from '@/db/schema';
import { reviewSchema } from '@/lib/validation';
import { getCurrentUser } from '@/lib/session';
import { apiError, sameOrigin } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const productId = request.nextUrl.searchParams.get('productId');
    if (!productId) return NextResponse.json({ error: 'A productId is required.' }, { status: 400 });
    const rows = await db.select().from(reviews).where(eq(reviews.productId, productId)).orderBy(desc(reviews.createdAt)).limit(100);
    const [agg] = await db
      .select({ count: sql<number>`count(*)::int`, average: sql<number>`coalesce(avg(${reviews.rating}),0)::numeric(10,2)` })
      .from(reviews)
      .where(eq(reviews.productId, productId));
    return NextResponse.json({ reviews: rows, count: agg?.count ?? 0, average: Number(agg?.average ?? 0) });
  } catch (e) {
    return apiError(e);
  }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  try {
    const current = await getCurrentUser();
    if (!current) return NextResponse.json({ error: 'Sign in to write a review.' }, { status: 401 });
    const limit = await rateLimit(`review:${current.profile.userId}`, 10, 3600);
    if (!limit.allowed) return NextResponse.json({ error: 'Too many reviews submitted. Please try again later.' }, { status: 429 });
    const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Please check your review and rating.' }, { status: 400 });

    const [purchase] = await db
      .select({ orderItemId: orderItems.id })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(and(eq(orders.userId, current.profile.userId), eq(orderItems.productId, parsed.data.productId), eq(orders.status, 'delivered')))
      .limit(1);
    if (!purchase) return NextResponse.json({ error: 'You can review this product once your order has been delivered.' }, { status: 403 });

    const [created] = await db
      .insert(reviews)
      .values({
        productId: parsed.data.productId,
        userId: current.profile.userId,
        orderItemId: purchase.orderItemId,
        rating: parsed.data.rating,
        title: parsed.data.title || null,
        body: parsed.data.body,
        authorName: current.profile.name,
      })
      .onConflictDoUpdate({
        target: [reviews.userId, reviews.productId],
        set: { rating: parsed.data.rating, title: parsed.data.title || null, body: parsed.data.body },
      })
      .returning();
    return NextResponse.json({ review: created }, { status: 201 });
  } catch (e) {
    return apiError(e);
  }
}
