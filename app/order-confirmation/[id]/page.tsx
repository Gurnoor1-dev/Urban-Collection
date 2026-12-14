import Link from 'next/link';
import { eq } from 'drizzle-orm';
import { CheckCircle2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import { orders, orderItems } from '@/db/schema';
import { getCurrentUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function OrderConfirmationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = await getCurrentUser();
  if (!current) notFound();
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order || order.userId !== current.profile.userId) notFound();
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));

  const estimate = new Date(order.createdAt);
  estimate.setDate(estimate.getDate() + (order.shippingMethod === 'express' ? 2 : 6));
  const address = order.shippingAddress as { name: string; address: string; city: string; state: string; postalCode: string };

  return (
    <main className="shell" style={{ paddingBottom: 60 }}>
      <div className="confirm-hero">
        <div className="confirm-icon"><CheckCircle2 size={30} /></div>
        <span className="eyebrow">{order.paymentMethod === 'cod' ? 'Order confirmed' : 'Payment successful'}</span>
        <h1>Thank you — it&apos;s on the way.</h1>
        <p className="muted">Order <strong className="tabular">{order.orderNumber}</strong> · Estimated delivery by {estimate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}</p>
      </div>

      <div className="cart-layout" style={{ maxWidth: 900, margin: '0 auto' }}>
        <section className="panel">
          <span className="eyebrow">Order summary</span>
          {items.map((i) => (
            <div className="summary-line" key={i.id}><span>{i.productName} · {i.size} × {i.quantity}</span><strong>₹{i.lineTotalInr.toLocaleString('en-IN')}</strong></div>
          ))}
          <div className="summary-line"><span>Subtotal</span><strong>₹{order.subtotalInr.toLocaleString('en-IN')}</strong></div>
          {order.discountInr > 0 && <div className="summary-line" style={{ color: 'var(--success)' }}><span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span><strong>−₹{order.discountInr.toLocaleString('en-IN')}</strong></div>}
          <div className="summary-line"><span>Shipping</span><strong>{order.shippingInr === 0 ? 'Free' : `₹${order.shippingInr}`}</strong></div>
          <div className="summary-line summary-total"><span>Total</span><strong>₹{order.totalInr.toLocaleString('en-IN')}</strong></div>
          <div className="notice" style={{ marginTop: 14 }}>{order.paymentMethod === 'cod' ? `Pay ₹${order.totalInr.toLocaleString('en-IN')} in cash when your order is delivered.` : 'Paid securely via Razorpay.'}</div>
        </section>
        <aside className="panel" style={{ height: 'max-content' }}>
          <span className="eyebrow">Shipping to</span>
          <p style={{ fontSize: 13, lineHeight: 1.8, marginTop: 10 }}>
            {address.name}<br />{address.address}<br />{address.city}, {address.state} {address.postalCode}
          </p>
          <div className="button-row" style={{ marginTop: 18 }}>
            <Link className="button" style={{ flex: 1 }} href={`/account/orders/${order.id}`}>Track order</Link>
            <Link className="button outline" style={{ flex: 1 }} href="/shop">Keep shopping</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
