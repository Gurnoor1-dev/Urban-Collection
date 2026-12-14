'use client';
import { useState } from 'react';
import { useCart } from './cart-provider';

export function CouponBox() {
  const { subtotal, coupon, setCoupon } = useCart();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function apply(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/coupons/validate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, subtotalInr: subtotal }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid code.');
      setCoupon({ code: data.code, discountInr: data.discountInr });
      setCode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  if (coupon) {
    return (
      <div className="coupon-applied">
        <span><strong>{coupon.code}</strong> applied · −₹{coupon.discountInr.toLocaleString('en-IN')}</span>
        <button onClick={() => setCoupon(null)}>Remove</button>
      </div>
    );
  }

  return (
    <div>
      <form className="coupon-row" onSubmit={apply}>
        <input placeholder="Promo code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} aria-label="Promo code" />
        <button className="button outline small" disabled={busy}>{busy ? 'Checking…' : 'Apply'}</button>
      </form>
      {error && <p style={{ color: 'var(--danger)', fontSize: 11, margin: '-8px 0 12px' }}>{error}</p>}
    </div>
  );
}
