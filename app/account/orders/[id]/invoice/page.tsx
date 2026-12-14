import { redirect, notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/session';
import { db } from '@/db';
import { orders, orderItems } from '@/db/schema';
import { PrintButton } from '@/components/print-button';

export const dynamic = 'force-dynamic';

const GSTIN = '07AACCU9603R1ZX';
const CGST_RATE = 2.5;
const SGST_RATE = 2.5;

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = await getCurrentUser();
  if (!current) redirect(`/sign-in?redirectTo=/account/orders/${id}/invoice`);
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order || order.userId !== current.profile.userId) notFound();
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
  const address = order.shippingAddress as { name: string; address: string; city: string; state: string; postalCode: string };

  const taxableValue = Math.round((order.subtotalInr - order.discountInr) / 1.05);
  const cgst = Math.round(taxableValue * (CGST_RATE / 100));
  const sgst = Math.round(taxableValue * (SGST_RATE / 100));

  return (
    <main className="shell" style={{ padding: '40px 0' }}>
      <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <PrintButton />
      </div>
      <div className="invoice-sheet">
        <div className="invoice-head">
          <div>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>Urban Collection</strong>
            <p className="muted" style={{ fontSize: 11, lineHeight: 1.7, marginTop: 6 }}>14 Lodhi Industrial Estate<br />New Delhi, Delhi 110003, India<br />GSTIN: {GSTIN}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, margin: 0 }}>Tax Invoice</h2>
            <p className="muted" style={{ fontSize: 11, marginTop: 6 }}>Invoice No. INV-{order.orderNumber}<br />Date: {new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <span className="eyebrow">Billed to</span>
            <p style={{ fontSize: 12.5, lineHeight: 1.8, marginTop: 6 }}>{address.name}<br />{address.address}<br />{address.city}, {address.state} {address.postalCode}</p>
          </div>
          <div>
            <span className="eyebrow">Payment</span>
            <p style={{ fontSize: 12.5, lineHeight: 1.8, marginTop: 6 }}>{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay (Online)'}<br />Status: {order.paymentStatus}</p>
          </div>
        </div>

        <table className="invoice-table">
          <thead><tr><th>Item</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}><td>{item.productName} ({item.colorName}, {item.size})</td><td>{item.quantity}</td><td>₹{item.unitPriceInr.toLocaleString('en-IN')}</td><td>₹{item.lineTotalInr.toLocaleString('en-IN')}</td></tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginLeft: 'auto', maxWidth: 280 }}>
          <div className="summary-line"><span>Taxable value</span><strong>₹{taxableValue.toLocaleString('en-IN')}</strong></div>
          {order.discountInr > 0 && <div className="summary-line"><span>Discount</span><strong>−₹{order.discountInr.toLocaleString('en-IN')}</strong></div>}
          <div className="summary-line"><span>CGST @ {CGST_RATE}%</span><strong>₹{cgst.toLocaleString('en-IN')}</strong></div>
          <div className="summary-line"><span>SGST @ {SGST_RATE}%</span><strong>₹{sgst.toLocaleString('en-IN')}</strong></div>
          <div className="summary-line"><span>Shipping</span><strong>{order.shippingInr === 0 ? 'Free' : `₹${order.shippingInr}`}</strong></div>
          <div className="summary-line summary-total"><span>Total paid</span><strong>₹{order.totalInr.toLocaleString('en-IN')}</strong></div>
        </div>

        <p className="muted" style={{ fontSize: 10, marginTop: 30, textAlign: 'center' }}>This is a computer-generated invoice and does not require a signature.</p>
      </div>
    </main>
  );
}
