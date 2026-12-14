import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { desc, eq } from 'drizzle-orm';
import { Package } from 'lucide-react';
import { getCurrentUser } from '@/lib/session';
import { db } from '@/db';
import { orders, orderItems } from '@/db/schema';
import { AccountSidebar } from '@/components/account-sidebar';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const current = await getCurrentUser();
  if (!current) redirect('/sign-in?redirectTo=/account/orders');
  const rows = await db.select().from(orders).where(eq(orders.userId, current.profile.userId)).orderBy(desc(orders.createdAt));
  const withItems = await Promise.all(rows.map(async (o) => ({ ...o, items: await db.select().from(orderItems).where(eq(orderItems.orderId, o.id)) })));

  return (
    <main className="shell">
      <div className="page-title"><span className="eyebrow">Order history</span><h1>My orders.</h1><p>Track active orders and revisit past purchases.</p></div>
      <div className="dashboard">
        <AccountSidebar />
        <section>
          {withItems.length === 0 ? (
            <div className="empty"><span className="empty-icon"><Package size={22} /></span><h3>No orders yet.</h3><p>Your next favourite is waiting.</p><Link className="button" href="/shop" style={{ marginTop: 12 }}>Explore the collection</Link></div>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              {withItems.map((o) => (
                <Link key={o.id} href={`/account/orders/${o.id}`} className="panel" style={{ display: 'block' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <div>
                      <span className="eyebrow">{o.orderNumber}</span>
                      <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 5 }}>{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                    </div>
                    <span className={`status-pill ${o.status}`}>{o.status.replaceAll('_', ' ')}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 12, marginTop: 16, alignItems: 'center' }}>
                    {o.items.slice(0, 4).map((item, i) => (
                      <Image key={i} src={item.imageUrl} alt={item.productName} width={56} height={66} unoptimized style={{ objectFit: 'cover', borderRadius: 8 }} />
                    ))}
                    <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                      <strong>₹{o.totalInr.toLocaleString('en-IN')}</strong>
                      <div className="muted" style={{ fontSize: 10, marginTop: 5 }}>{o.items.length} line {o.items.length === 1 ? 'item' : 'items'}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
