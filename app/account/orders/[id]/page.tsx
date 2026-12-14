import Link from 'next/link';
import Image from 'next/image';
import { redirect, notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { FileText } from 'lucide-react';
import { getCurrentUser } from '@/lib/session';
import { db } from '@/db';
import { orders, orderItems } from '@/db/schema';
import { TIMELINE_STEPS, timelineIndex } from '@/lib/order-timeline';
import { OrderReturnAction } from '@/components/order-return-action';

export const dynamic = 'force-dynamic';

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = await getCurrentUser();
  if (!current) redirect(`/sign-in?redirectTo=/account/orders/${id}`);
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order || order.userId !== current.profile.userId) notFound();
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
  const address = order.shippingAddress as { name: string; address: string; city: string; state: string; postalCode: string; phone: string };

  const idx = timelineIndex(order.status);
  const cancelled = idx === -2;
  const pendingPayment = idx === -1;

  return (
    <main className="shell">
      <div className="breadcrumb"><Link href="/account">Account</Link><span className="sep">/</span><Link href="/account/orders">Orders</Link><span className="sep">/</span><span>{order.orderNumber}</span></div>
      <div className="page-title" style={{ paddingTop: 16 }}>
        <span className="eyebrow">Order {order.orderNumber}</span>
        <h1>Order details &amp; tracking.</h1>
        <p>Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </div>

      <div className="cart-layout">
        <section className="panel">
          <span className="eyebrow">Tracking</span>
          {cancelled ? (
            <div className="notice error" style={{ marginTop: 14 }}>This order was {order.status}.</div>
          ) : pendingPayment ? (
            <div className="notice" style={{ marginTop: 14 }}>Awaiting payment confirmation.</div>
          ) : (
            <div className="timeline" style={{ marginTop: 18 }}>
              {TIMELINE_STEPS.map((step, i) => (
                <div key={step.key} className={`timeline-step${i < idx ? ' done' : ''}${i === idx ? ' current' : ''}`}>
                  <span className="timeline-dot">{i + 1}</span>
                  <div className="timeline-content"><strong>{step.label}</strong><span>{step.detail}</span></div>
                </div>
              ))}
            </div>
          )}
          {order.trackingNumber && (
            <div className="notice" style={{ marginTop: 16 }}>Courier: {order.carrier || 'Standard courier partner'} · Tracking ID: <strong className="tabular">{order.trackingNumber}</strong></div>
          )}

          <span className="eyebrow" style={{ marginTop: 28, display: 'block' }}>Items</span>
          <div style={{ display: 'grid', gap: 14, marginTop: 10 }}>
            {items.map((item) => (
              <div key={item.id} style={{ display: 'flex', gap: 14, alignItems: 'center', borderBottom: '1px solid var(--line)', paddingBottom: 14 }}>
                <Image src={item.imageUrl} alt={item.productName} width={64} height={76} unoptimized style={{ objectFit: 'cover', borderRadius: 8 }} />
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 13 }}>{item.productName}</strong>
                  <p className="muted" style={{ fontSize: 11, margin: '3px 0' }}>{item.colorName} · Size {item.size} · Qty {item.quantity}</p>
                </div>
                <strong style={{ fontSize: 13 }}>₹{item.lineTotalInr.toLocaleString('en-IN')}</strong>
              </div>
            ))}
          </div>

          {order.status === 'delivered' && (
            <OrderReturnAction orderId={order.id} items={items.map((i) => ({ id: i.id, productName: i.productName, size: i.size, colorName: i.colorName }))} />
          )}
        </section>

        <aside className="panel" style={{ height: 'max-content' }}>
          <span className="eyebrow">Billing summary</span>
          <div className="summary-line"><span>Subtotal</span><strong>₹{order.subtotalInr.toLocaleString('en-IN')}</strong></div>
          {order.discountInr > 0 && <div className="summary-line" style={{ color: 'var(--success)' }}><span>Discount</span><strong>−₹{order.discountInr.toLocaleString('en-IN')}</strong></div>}
          <div className="summary-line"><span>Shipping</span><strong>{order.shippingInr === 0 ? 'Free' : `₹${order.shippingInr}`}</strong></div>
          <div className="summary-line summary-total"><span>Total</span><strong>₹{order.totalInr.toLocaleString('en-IN')}</strong></div>
          <div className="notice" style={{ marginTop: 10 }}>{order.paymentMethod === 'cod' ? (order.codCollected ? 'Paid via Cash on Delivery.' : 'Pay via Cash on Delivery on arrival.') : `Paid via Razorpay · ${order.paymentStatus}`}</div>

          <span className="eyebrow" style={{ marginTop: 22, display: 'block' }}>Shipping address</span>
          <p style={{ fontSize: 12.5, lineHeight: 1.8, marginTop: 8 }}>{address.name}<br />{address.address}<br />{address.city}, {address.state} {address.postalCode}<br />{address.phone}</p>

          <Link href={`/account/orders/${order.id}/invoice`} className="button outline small" style={{ width: '100%', marginTop: 16 }}><FileText size={13} /> View GST invoice</Link>
        </aside>
      </div>
    </main>
  );
}
