import { NextResponse, type NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import { adminOrderUpdateSchema } from '@/lib/validation';
import { db } from '@/db';
import { orders, orderEvents, adminAuditLogs } from '@/db/schema';
import { cancelPendingOrder } from '@/lib/order-inventory';
import { requireAdmin } from '@/lib/session';
import { sameOrigin } from '@/lib/http';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  try {
    const current = await requireAdmin();
    const { id } = await params;
    const parsed = adminOrderUpdateSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: 'Invalid order update' }, { status: 400 });
    const [old] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (!old) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    const patch = parsed.data;

    if (patch.status === 'cancelled') {
      if (old.paymentStatus === 'paid' || old.paymentStatus === 'authorized' || old.paymentStatus === 'refunding') {
        return NextResponse.json({ error: 'A paid order must be refunded through the refund action before cancellation.' }, { status: 409 });
      }
      if (old.status !== 'pending_payment') {
        return NextResponse.json({ error: 'Only unpaid pending orders can be cancelled directly.' }, { status: 409 });
      }
      const cancelled = await cancelPendingOrder(id, current.profile.userId, patch.adminNote || 'Cancelled by an administrator.');
      return NextResponse.json({ order: cancelled });
    }
    if (patch.status === 'delivered' && old.status !== 'shipped') {
      return NextResponse.json({ error: 'Only shipped orders can be marked delivered.' }, { status: 409 });
    }
    if (patch.status === 'shipped' && !patch.trackingNumber && !old.trackingNumber) {
      return NextResponse.json({ error: 'Add a tracking number before marking the order shipped.' }, { status: 400 });
    }

    const timestamps: Partial<typeof orders.$inferInsert> = {};
    if (patch.status === 'shipped' && !old.shippedAt) timestamps.shippedAt = new Date();
    if (patch.status === 'delivered' && !old.deliveredAt) timestamps.deliveredAt = new Date();

    const [updated] = await db
      .update(orders)
      .set({ ...patch, ...timestamps, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();

    if (patch.status && patch.status !== old.status) {
      await db.insert(orderEvents).values({ orderId: id, actorUserId: current.profile.userId, fromStatus: old.status, toStatus: patch.status, note: patch.adminNote || `Status changed by ${current.profile.name}.` });
    }
    await db.insert(adminAuditLogs).values({ actorUserId: current.profile.userId, action: 'order.updated', entityType: 'order', entityId: id, metadata: patch });
    return NextResponse.json({ order: updated });
  } catch (e) {
    if (e instanceof Error && e.message === 'ORDER_CANNOT_BE_CANCELLED') {
      return NextResponse.json({ error: 'Only an unpaid pending order can be cancelled directly.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Admin access required' }, { status: e instanceof Error && e.message === 'UNAUTHORIZED' ? 401 : 403 });
  }
}
