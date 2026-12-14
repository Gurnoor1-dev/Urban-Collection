'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import Link from 'next/link';
import { useCart } from '@/components/cart-provider';

declare global { interface Window { Razorpay?: new (options: Record<string, unknown>) => { open: () => void }; } }

type SavedAddress = { id: string; label: string; fullName: string; phone: string; line1: string; line2: string | null; city: string; state: string; postalCode: string; isDefault: boolean };

const EMPTY_FORM = { name: '', email: '', phone: '', address: '', city: '', state: 'Haryana', postalCode: '', note: '' };

export default function CheckoutPage() {
  const { items, subtotal, clear, coupon, setCoupon, shippingMethod, setShippingMethod } = useCart();
  const router = useRouter();
  const [form, setForm] = useState(EMPTY_FORM);
  const [addresses, setAddresses] = useState<SavedAddress[] | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [scriptReady, setScriptReady] = useState(false);

  useEffect(() => {
    fetch('/api/addresses').then((r) => (r.ok ? r.json() : { addresses: [] })).then((d) => {
      const list: SavedAddress[] = d.addresses || [];
      setAddresses(list);
      const def = list.find((a) => a.isDefault) || list[0];
      if (def) {
        setSelectedAddressId(def.id);
        setForm((f) => ({ ...f, name: def.fullName, phone: def.phone, address: [def.line1, def.line2].filter(Boolean).join(', '), city: def.city, state: def.state, postalCode: def.postalCode }));
      }
    }).catch(() => setAddresses([]));
  }, []);

  function pickAddress(id: string) {
    setSelectedAddressId(id);
    if (id === 'new') { setForm((f) => ({ ...EMPTY_FORM, email: f.email })); return; }
    const a = addresses?.find((x) => x.id === id);
    if (a) setForm((f) => ({ ...f, name: a.fullName, phone: a.phone, address: [a.line1, a.line2].filter(Boolean).join(', '), city: a.city, state: a.state, postalCode: a.postalCode }));
  }

  const shippingInr = shippingMethod === 'express' ? (subtotal >= 2499 ? 249 : 348) : subtotal >= 2499 ? 0 : 99;
  const discount = coupon?.discountInr || 0;
  const total = Math.max(0, subtotal - discount) + shippingInr;
  const codAvailable = total <= 15000;

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (!items.length) throw new Error('Your bag is empty.');
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
          shippingAddress: form,
          customerNote: form.note,
          couponCode: coupon?.code,
          shippingMethod,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start checkout.');

      if (data.paymentMethod === 'cod') {
        clear();
        router.push(`/order-confirmation/${data.orderId}`);
        return;
      }

      if (!window.Razorpay) throw new Error('Razorpay checkout is not ready. Refresh and try again.');
      const checkout = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: 'INR',
        name: 'Urban Collection',
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: { name: form.name, email: form.email, contact: form.phone },
        theme: { color: '#a34d2c' },
        handler: async (response: Record<string, string>) => {
          const verified = await fetch('/api/payments/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...response, orderId: data.orderId }) });
          const result = await verified.json();
          if (!verified.ok) throw new Error(result.error || 'Payment verification failed.');
          clear();
          router.push(`/order-confirmation/${data.orderId}`);
        },
      });
      checkout.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setBusy(false);
    }
  }

  if (!items.length) {
    return (
      <main className="shell">
        <div className="page-title"><h1>Checkout</h1></div>
        <div className="empty"><h3>Your bag is empty.</h3><Link className="button" href="/shop">Shop now</Link></div>
      </main>
    );
  }

  return (
    <main className="shell">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" onLoad={() => setScriptReady(true)} />
      <div className="page-title">
        <span className="eyebrow">Almost yours</span>
        <h1>Secure checkout.</h1>
        <p>Choose your delivery address, speed and payment method below.</p>
      </div>
      <div className="cart-layout">
        <form className="form-card" onSubmit={placeOrder}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 18, marginBottom: 14 }}>Delivery address</h2>

          {addresses && addresses.length > 0 && (
            <div className="option-grid" style={{ marginBottom: 16 }}>
              {addresses.map((a) => (
                <div key={a.id} className={`option-card${selectedAddressId === a.id ? ' selected' : ''}`} onClick={() => pickAddress(a.id)}>
                  {a.isDefault && <span className="option-tag badge badge-outline">Default</span>}
                  <h4>{a.label}</h4>
                  <p>{a.fullName}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{a.city}, {a.state} {a.postalCode}<br />{a.phone}</p>
                </div>
              ))}
              <div className={`option-card${selectedAddressId === 'new' ? ' selected' : ''}`} onClick={() => pickAddress('new')}>
                <h4>+ Use a new address</h4>
                <p>Enter delivery details for this order only.</p>
              </div>
            </div>
          )}

          <div className="field"><label>Full name</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="field"><label>Email</label><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div className="field"><label>Phone number</label><input required pattern="[0-9+ -]{10,15}" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div className="field"><label>Address</label><textarea required rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="two-col">
            <div className="field"><label>City</label><input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
            <div className="field"><label>State</label><input required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></div>
          </div>
          <div className="field"><label>PIN code</label><input required pattern="[0-9]{6}" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} /></div>
          <div className="field"><label>Delivery note (optional)</label><textarea rows={2} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></div>

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 18, margin: '22px 0 12px' }}>Delivery speed</h2>
          <div className="choice-grid">
            <label className={`choice-tile${shippingMethod === 'standard' ? ' selected' : ''}`}>
              <div className="choice-main"><input type="radio" checked={shippingMethod === 'standard'} onChange={() => setShippingMethod('standard')} /><div>Standard<span className="choice-sub">3–6 business days</span></div></div>
              <span className="choice-price">{subtotal >= 2499 ? 'Free' : '₹99'}</span>
            </label>
            <label className={`choice-tile${shippingMethod === 'express' ? ' selected' : ''}`}>
              <div className="choice-main"><input type="radio" checked={shippingMethod === 'express'} onChange={() => setShippingMethod('express')} /><div>Express<span className="choice-sub">1–2 business days</span></div></div>
              <span className="choice-price">{subtotal >= 2499 ? '₹249' : '₹348'}</span>
            </label>
          </div>

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 18, margin: '22px 0 12px' }}>Payment method</h2>
          <div className="choice-grid">
            <label className={`choice-tile${paymentMethod === 'razorpay' ? ' selected' : ''}`}>
              <div className="choice-main"><input type="radio" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} /><div>UPI, Cards &amp; Net Banking<span className="choice-sub">Pay securely via Razorpay</span></div></div>
            </label>
            <label className={`choice-tile${paymentMethod === 'cod' ? ' selected' : ''}${!codAvailable ? ' disabled' : ''}`} style={!codAvailable ? { opacity: 0.5, pointerEvents: 'none' } : undefined}>
              <div className="choice-main"><input type="radio" checked={paymentMethod === 'cod'} disabled={!codAvailable} onChange={() => setPaymentMethod('cod')} /><div>Cash on Delivery<span className="choice-sub">{codAvailable ? 'Pay when your order arrives' : 'Unavailable above ₹15,000'}</span></div></div>
            </label>
          </div>

          {error && <div className="notice error" style={{ marginTop: 16 }}>{error}</div>}
          <button className="button" style={{ width: '100%', marginTop: 18 }} disabled={busy || (paymentMethod === 'razorpay' && !scriptReady)}>
            {busy ? 'Placing your order…' : paymentMethod === 'cod' ? 'Place order · Cash on Delivery' : !scriptReady ? 'Loading secure checkout…' : `Pay ₹${total.toLocaleString('en-IN')} securely`}
          </button>
        </form>

        <aside className="panel" style={{ height: 'max-content' }}>
          <span className="eyebrow">Your order</span>
          {items.map((i) => (
            <div className="summary-line" key={i.variantId}><span>{i.name} · {i.size} × {i.quantity}</span><strong>₹{(i.priceInr * i.quantity).toLocaleString('en-IN')}</strong></div>
          ))}
          <div className="summary-line"><span>Subtotal</span><strong>₹{subtotal.toLocaleString('en-IN')}</strong></div>
          {discount > 0 && (
            <div className="summary-line" style={{ color: 'var(--success)' }}>
              <span>Discount ({coupon?.code})</span>
              <strong>−₹{discount.toLocaleString('en-IN')} <button type="button" className="quiet-link" onClick={() => setCoupon(null)} style={{ marginLeft: 6 }}>Remove</button></strong>
            </div>
          )}
          <div className="summary-line"><span>Shipping ({shippingMethod})</span><strong>{shippingInr === 0 ? 'Free' : `₹${shippingInr}`}</strong></div>
          <div className="summary-line summary-total"><span>Total</span><strong>₹{total.toLocaleString('en-IN')}</strong></div>
          <div className="notice" style={{ marginTop: 15 }}>Test mode only. No order is marked paid until server-side Razorpay signature and payment status verification succeed.</div>
        </aside>
      </div>
    </main>
  );
}
