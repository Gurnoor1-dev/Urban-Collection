'use client';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '@/components/cart-provider';
import { CouponBox } from '@/components/coupon-box';

export default function CartPage() {
  const { items, subtotal, setQuantity, remove, coupon } = useCart();
  const shipping = subtotal >= 2499 ? 0 : 99;
  const discount = coupon?.discountInr || 0;
  const total = Math.max(0, subtotal - discount) + shipping;

  return (
    <main className="shell">
      <div className="page-title">
        <span className="eyebrow">Your edit</span>
        <h1>The bag.</h1>
        <p>Good choices. Let&apos;s make them yours.</p>
      </div>
      {items.length === 0 ? (
        <div className="empty">
          <h3>Your bag is taking a breather.</h3>
          <p>Find something worth wearing on repeat.</p>
          <Link className="button" href="/shop" style={{ marginTop: 12 }}>Explore the collection</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <section className="panel">
            {items.map((i) => (
              <div className="cart-row" key={i.variantId}>
                <Image src={i.imageUrl} alt={i.name} width={100} height={120} unoptimized />
                <div>
                  <Link href={i.slug ? `/product/${i.slug}` : '#'}><strong>{i.name}</strong></Link>
                  <p className="muted" style={{ fontSize: 11 }}>{i.colorName} · Size {i.size}</p>
                  <div style={{ fontWeight: 700, fontSize: 12 }}>₹{i.priceInr.toLocaleString('en-IN')}</div>
                  <div className="qty-control" style={{ width: 'max-content', marginTop: 12 }}>
                    <button onClick={() => setQuantity(i.variantId, i.quantity - 1)} aria-label="Decrease"><Minus size={12} /></button>
                    <span style={{ fontSize: 11 }}>{i.quantity}</span>
                    <button onClick={() => setQuantity(i.variantId, i.quantity + 1)} aria-label="Increase"><Plus size={12} /></button>
                  </div>
                </div>
                <button className="icon-link" onClick={() => remove(i.variantId)} aria-label="Remove item"><Trash2 size={16} /></button>
              </div>
            ))}
          </section>
          <aside className="panel" style={{ height: 'max-content' }}>
            <span className="eyebrow">Order summary</span>
            <div style={{ marginTop: 14 }}><CouponBox /></div>
            <div className="summary-line"><span>Subtotal</span><strong>₹{subtotal.toLocaleString('en-IN')}</strong></div>
            {discount > 0 && <div className="summary-line" style={{ color: 'var(--success)' }}><span>Discount</span><strong>−₹{discount.toLocaleString('en-IN')}</strong></div>}
            <div className="summary-line"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span></div>
            <div className="summary-line summary-total"><span>Total</span><strong>₹{total.toLocaleString('en-IN')}</strong></div>
            <p className="muted" style={{ fontSize: 10, lineHeight: 1.6 }}>Free delivery on orders above ₹2,499. Express shipping and Cash on Delivery available at checkout.</p>
            <Link href="/checkout" className="button" style={{ width: '100%', marginTop: 12 }}>Continue to checkout</Link>
          </aside>
        </div>
      )}
    </main>
  );
}
