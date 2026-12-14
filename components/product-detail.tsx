'use client';
import { useMemo, useState } from 'react';
import Image from 'next/image';
import { ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { useCart } from './cart-provider';
import { WishlistButton } from './wishlist-button';
import { StarRating } from './star-rating';
import { SizeChartModal } from './size-chart-modal';
import type { CatalogProduct } from '@/lib/catalog';

export function ProductDetail({ product }: { product: CatalogProduct }) {
  const { add } = useCart();
  const colors = useMemo(() => [...new Map(product.variants.map((v) => [v.colorName, v])).values()], [product.variants]);
  const [colorName, setColorName] = useState(colors[0]?.colorName || '');
  const sizesForColor = useMemo(() => product.variants.filter((v) => v.colorName === colorName), [product.variants, colorName]);
  const [size, setSize] = useState(sizesForColor.find((v) => v.stockCount > 0)?.size || sizesForColor[0]?.size || '');
  const selected = sizesForColor.find((v) => v.size === size);
  const [added, setAdded] = useState(false);
  const isBottoms = product.category === 'Cargos' || product.category === 'Denim';

  return (
    <div style={{ alignSelf: 'start' }}>
      <span className="eyebrow">{product.category} · {product.audience}</span>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px,4vw,48px)', letterSpacing: '-.02em', lineHeight: 1.05, margin: '14px 0' }}>{product.name}</h1>

      <div className="rating-row" style={{ marginBottom: 14 }}>
        <StarRating value={4.6} />
        <span>4.6 · see reviews below</span>
      </div>

      <div className="pdp-price">
        ₹{product.priceInr.toLocaleString('en-IN')}
        {product.compareAtInr && <span className="old-price" style={{ fontSize: 15 }}>₹{product.compareAtInr.toLocaleString('en-IN')}</span>}
        {product.compareAtInr && <span className="badge badge-sale">{Math.round(100 - (product.priceInr / product.compareAtInr) * 100)}% off</span>}
      </div>
      <p className="muted" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.08em', marginTop: 4 }}>Inclusive of all taxes</p>

      <p style={{ color: 'var(--muted)', lineHeight: 1.85, fontSize: 13.5, margin: '18px 0' }}>{product.description}</p>

      <div className="field">
        <label>Colour — {colorName}</label>
        <div className="swatch-row">
          {colors.map((v) => (
            <button key={v.colorName} type="button" className={`swatch${v.colorName === colorName ? ' active' : ''}`} style={{ background: v.colorHex }} onClick={() => { setColorName(v.colorName); const firstInStock = product.variants.find((x) => x.colorName === v.colorName && x.stockCount > 0); setSize(firstInStock?.size || ''); }} aria-label={v.colorName} title={v.colorName} />
          ))}
        </div>
      </div>

      <div className="field">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label style={{ margin: 0 }}>Size</label>
          <SizeChartModal isBottoms={isBottoms} />
        </div>
        <div className="size-row">
          {sizesForColor.map((v) => (
            <button key={v.size} type="button" className={`size-pill${v.size === size ? ' active' : ''}${v.stockCount === 0 ? ' disabled' : ''}`} disabled={v.stockCount === 0} onClick={() => setSize(v.size)}>{v.size}</button>
          ))}
        </div>
        {selected && selected.stockCount > 0 && selected.stockCount <= 5 && <p style={{ color: 'var(--accent)', fontSize: 11, marginTop: 8 }}>Only {selected.stockCount} left in this size</p>}
      </div>

      <div className="button-row" style={{ marginTop: 10 }}>
        <button className="button" style={{ flex: 1 }} disabled={!selected || selected.stockCount === 0} onClick={() => {
          if (!selected) return;
          add({ productId: product.id, slug: product.slug, variantId: selected.id, name: product.name, imageUrl: product.imageUrl, priceInr: product.priceInr, sku: selected.sku, colorName: selected.colorName, size: selected.size, stockCount: selected.stockCount });
          setAdded(true);
          setTimeout(() => setAdded(false), 1600);
        }}>{!selected || selected.stockCount === 0 ? 'Out of stock' : added ? 'Added to bag' : 'Add to bag'}</button>
        <div style={{ border: '1px solid var(--line)', borderRadius: 'var(--radius-pill)', display: 'grid', placeItems: 'center' }}>
          <WishlistButton productId={product.id} />
        </div>
      </div>

      <div className="feature-strip" style={{ gridTemplateColumns: '1fr', padding: 16, gap: 10, marginTop: 24 }}>
        <div className="feature"><span className="feature-icon"><Truck size={16} /></span><div><strong>Free shipping</strong><span>On orders above ₹2,499 · 3–6 business days</span></div></div>
        <div className="feature"><span className="feature-icon"><RefreshCw size={16} /></span><div><strong>7-day returns</strong><span>Easy size exchange from your account</span></div></div>
        <div className="feature"><span className="feature-icon"><ShieldCheck size={16} /></span><div><strong>Secure checkout</strong><span>UPI, cards, net banking &amp; COD</span></div></div>
      </div>

      <div className="accordion" style={{ marginTop: 10 }}>
        <details className="accordion-item" open>
          <summary>Fabric &amp; fit</summary>
          <div className="accordion-body">
            <div>Fabric — {product.fabric || 'Premium cotton blend'}</div>
            <div>Fit — {product.fit || 'Relaxed everyday fit'}</div>
            <div>Weight — {product.gsm || 'Everyday weight'}</div>
          </div>
        </details>
        <details className="accordion-item">
          <summary>Care instructions</summary>
          <div className="accordion-body">Machine wash cold with like colours. Do not bleach. Tumble dry low. Warm iron if needed, inside out. Avoid direct sunlight for extended drying to preserve colour.</div>
        </details>
        <details className="accordion-item">
          <summary>Shipping &amp; returns</summary>
          <div className="accordion-body">Dispatched within 24–48 hours. Standard delivery in 3–6 business days, express in 1–2 business days. Returns and exchanges accepted within 7 days of delivery — see our <a className="quiet-link" href="/returns-policy">returns policy</a>.</div>
        </details>
      </div>
    </div>
  );
}
