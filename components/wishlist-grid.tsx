'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from './cart-provider';

type WishlistProduct = { id: string; slug: string; name: string; imageUrl: string; priceInr: number; compareAtInr: number | null; variants: { id: string; sku: string; colorName: string; size: string; stockCount: number }[] };
type WishlistItem = { id: string; product: WishlistProduct };

export function WishlistGrid() {
  const { add } = useCart();
  const [items, setItems] = useState<WishlistItem[] | null>(null);

  function load() {
    fetch('/api/wishlist').then((r) => (r.ok ? r.json() : { items: [] })).then((d) => setItems(d.items || [])).catch(() => setItems([]));
  }
  useEffect(() => { load(); }, []);

  async function remove(productId: string) {
    setItems((old) => old?.filter((i) => i.product.id !== productId) || null);
    await fetch(`/api/wishlist/${productId}`, { method: 'DELETE' });
  }

  if (!items) return <div className="empty">Loading your wishlist…</div>;
  if (items.length === 0) {
    return (
      <div className="empty">
        <span className="empty-icon"><Heart size={22} /></span>
        <h3>Nothing saved yet.</h3>
        <p>Tap the heart on any product to save it here.</p>
        <Link className="button" href="/shop" style={{ marginTop: 12 }}>Explore the collection</Link>
      </div>
    );
  }

  return (
    <div className="wishlist-grid">
      {items.map(({ product }) => {
        const available = product.variants.filter((v) => v.stockCount > 0);
        return (
          <article className="product-card" key={product.id}>
            <Link href={`/product/${product.slug}`} className="product-photo">
              <Image src={product.imageUrl} alt={product.name} fill sizes="(max-width:900px) 50vw, 33vw" unoptimized />
            </Link>
            <div className="product-info">
              <div><div className="product-name">{product.name}</div></div>
              <div className="product-price">₹{product.priceInr.toLocaleString('en-IN')}</div>
            </div>
            <div className="product-actions">
              <button className="button small" disabled={!available[0]} onClick={() => available[0] && add({ productId: product.id, slug: product.slug, variantId: available[0].id, name: product.name, imageUrl: product.imageUrl, priceInr: product.priceInr, sku: available[0].sku, colorName: available[0].colorName, size: available[0].size, stockCount: available[0].stockCount })}>
                <ShoppingBag size={13} /> Move to bag
              </button>
              <button className="button outline small" onClick={() => remove(product.id)} aria-label="Remove from wishlist"><Trash2 size={13} /></button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
