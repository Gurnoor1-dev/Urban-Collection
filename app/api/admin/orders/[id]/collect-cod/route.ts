import { NextResponse, type NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { orders, orderEvents, adminAuditLogs } from '@/db/schema';
import { requireAdmin } from '@/lib/session';
import { sameOrigin } from '@/lib/http';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  try {
    const current = await requireAdmin();
    const { id } = await params;
    const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (!order || order.paymentMethod !== 'cod' || order.codCollected) {
      return NextResponse.json({ error: 'This order is not an outstanding Cash on Delivery order.' }, { status: 409 });
    }
    const [updated] = await db
      .update(orders)
      .set({ paymentStatus: 'paid', codCollected: true, paidAt: new Date(), updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    await db.insert(orderEvents).values({ orderId: id, actorUserId: current.profile.userId, fromStatus: order.status, toStatus: order.status, note: `Cash on Delivery payment of ₹${order.totalInr.toLocaleString('en-IN')} collected and confirmed by ${current.profile.name}.` });
    await db.insert(adminAuditLogs).values({ actorUserId: current.profile.userId, action: 'order.cod_collected', entityType: 'order', entityId: id, metadata: { totalInr: order.totalInr } });
    return NextResponse.json({ order: updated });
  } catch (e) {
    return NextResponse.json({ error: 'Admin access required' }, { status: e instanceof Error && e.message === 'UNAUTHORIZED' ? 401 : 403 });
  }
}
