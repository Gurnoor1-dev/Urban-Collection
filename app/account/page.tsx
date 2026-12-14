import Link from 'next/link';
import { redirect } from 'next/navigation';
import { desc, eq } from 'drizzle-orm';
import { ArrowUpRight, Heart, MapPin, Package } from 'lucide-react';
import { getCurrentUser } from '@/lib/session';
import { db } from '@/db';
import { orders, wishlistItems, addresses } from '@/db/schema';
import { AccountSidebar } from '@/components/account-sidebar';

export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const current = await getCurrentUser();
  if (!current) redirect('/sign-in?redirectTo=/account');

  const [recentOrders, wishlistCount, addressCount] = await Promise.all([
    db.select().from(orders).where(eq(orders.userId, current.profile.userId)).orderBy(desc(orders.createdAt)).limit(3),
    db.select({ id: wishlistItems.id }).from(wishlistItems).where(eq(wishlistItems.userId, current.profile.userId)),
    db.select({ id: addresses.id }).from(addresses).where(eq(addresses.userId, current.profile.userId)),
  ]);
  const activeOrders = recentOrders.filter((o) => !['delivered', 'cancelled', 'refunded'].includes(o.status)).length;

  return (
    <main className="shell">
      <div className="page-title">
        <span className="eyebrow">Your space</span>
        <h1>Welcome back, {current.profile.name.split(' ')[0]}.</h1>
        <p>Your orders, delivery updates and account details — all in one place.</p>
      </div>
      <div className="dashboard">
        <AccountSidebar />
        <section>
          <div className="stats">
            <div className="stat"><span>Wallet balance</span><strong>₹{current.profile.walletBalanceInr.toLocaleString('en-IN')}</strong></div>
            <div className="stat"><span>Active orders</span><strong>{activeOrders}</strong></div>
            <div className="stat"><span>Wishlist items</span><strong>{wishlistCount.length}</strong></div>
            <div className="stat"><span>Saved addresses</span><strong>{addressCount.length}</strong></div>
          </div>

          <div className="panel" style={{ marginBottom: 20 }}>
            <span className="eyebrow">Account details</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, letterSpacing: '-.02em', margin: '8px 0' }}>{current.profile.name}</h2>
            <p className="muted">{current.profile.email}{current.profile.phone ? ` · ${current.profile.phone}` : ''}</p>
            <Link className="text-link" href="/account/profile" style={{ marginTop: 14, display: 'inline-flex' }}>Edit profile <ArrowUpRight size={13} /></Link>
          </div>

          <div className="section-head" style={{ marginBottom: 14 }}>
            <div><span className="eyebrow">Order history</span><h2>Recent orders</h2></div>
            <Link className="text-link" href="/account/orders">View all orders <ArrowUpRight size={13} /></Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="empty"><span className="empty-icon"><Package size={22} /></span><h3>No orders yet.</h3><p>Your next favourite is waiting.</p><Link className="button" href="/shop" style={{ marginTop: 12 }}>Explore the collection</Link></div>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              {recentOrders.map((o) => (
                <Link key={o.id} href={`/account/orders/${o.id}`} className="panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <span className="eyebrow">{o.orderNumber}</span>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 5 }}>{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · ₹{o.totalInr.toLocaleString('en-IN')}</div>
                  </div>
                  <span className={`status-pill ${o.status}`}>{o.status.replaceAll('_', ' ')}</span>
                </Link>
              ))}
            </div>
          )}

          <div className="testimonial-row" style={{ marginTop: 26, gridTemplateColumns: 'repeat(2,1fr)' }}>
            <Link href="/account/wishlist" className="testimonial-card" style={{ alignItems: 'flex-start' }}>
              <span className="feature-icon" style={{ marginBottom: 10 }}><Heart size={16} /></span>
              <strong>Wishlist</strong>
              <p>{wishlistCount.length} saved {wishlistCount.length === 1 ? 'item' : 'items'} waiting for you.</p>
            </Link>
            <Link href="/account/addresses" className="testimonial-card" style={{ alignItems: 'flex-start' }}>
              <span className="feature-icon" style={{ marginBottom: 10 }}><MapPin size={16} /></span>
              <strong>Addresses</strong>
              <p>Manage your saved shipping and billing addresses.</p>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
