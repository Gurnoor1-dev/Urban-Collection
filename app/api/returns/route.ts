import { NextResponse, type NextRequest } from 'next/server';
import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { returnRequests, orders, orderItems } from '@/db/schema';
import { returnRequestSchema } from '@/lib/validation';
import { getCurrentUser } from '@/lib/session';
import { apiError, sameOrigin } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const RETURN_WINDOW_DAYS = 7;

export async function GET() {
  try {
    const current = await getCurrentUser();
    if (!current) return NextResponse.json({ error: 'Sign in to view your returns.' }, { status: 401 });
    const rows = await db
      .select()
      .from(returnRequests)
      .where(eq(returnRequests.userId, current.profile.userId))
      .orderBy(desc(returnRequests.createdAt));
    return NextResponse.json({ returns: rows });
  } catch (e) {
    return apiError(e);
  }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  try {
    const current = await getCurrentUser();
    if (!current) return NextResponse.json({ error: 'Sign in to request a return or exchange.' }, { status: 401 });
    const limit = await rateLimit(`return:${current.profile.userId}`, 10, 3600);
    if (!limit.allowed) return NextResponse.json({ error: 'Too many return requests. Please try again later.' }, { status: 429 });
    const parsed = returnRequestSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Please check the return details.' }, { status: 400 });

    const [order] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, parsed.data.orderId), eq(orders.userId, current.profile.userId)))
      .limit(1);
    if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    if (order.status !== 'delivered' || !order.deliveredAt) {
      return NextResponse.json({ error: 'Only delivered orders are eligible for return or exchange.' }, { status: 409 });
    }
    const daysSinceDelivery = (Date.now() - new Date(order.deliveredAt).getTime()) / 86_400_000;
    if (daysSinceDelivery > RETURN_WINDOW_DAYS) {
      return NextResponse.json({ error: `The ${RETURN_WINDOW_DAYS}-day return window for this order has passed.` }, { status: 409 });
    }
    const [item] = await db
      .select({ id: orderItems.id })
      .from(orderItems)
      .where(and(eq(orderItems.id, parsed.data.orderItemId), eq(orderItems.orderId, order.id)))
      .limit(1);
    if (!item) return NextResponse.json({ error: 'That item is not part of this order.' }, { status: 404 });

    const [existing] = await db
      .select({ id: returnRequests.id })
      .from(returnRequests)
      .where(and(eq(returnRequests.orderItemId, parsed.data.orderItemId), eq(returnRequests.userId, current.profile.userId)))
      .limit(1);
    if (existing) return NextResponse.json({ error: 'A return or exchange request already exists for this item.' }, { status: 409 });

    const [created] = await db
      .insert(returnRequests)
      .values({ ...parsed.data, userId: current.profile.userId })
      .returning();
    return NextResponse.json({ return: created }, { status: 201 });
  } catch (e) {
    return apiError(e);
  }
}
