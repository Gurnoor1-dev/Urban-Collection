'use client';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
export type CartItem = { productId: string; slug?: string; variantId: string; name: string; imageUrl: string; priceInr: number; sku: string; colorName: string; size: string; quantity: number; stockCount: number };
export type AppliedCoupon = { code: string; discountInr: number };
type CartContextValue = {
  items: CartItem[]; count: number; subtotal: number;
  add: (item: Omit<CartItem, 'quantity'>) => void; setQuantity: (variantId: string, quantity: number) => void; remove: (variantId: string) => void; clear: () => void;
  coupon: AppliedCoupon | null; setCoupon: (c: AppliedCoupon | null) => void;
  shippingMethod: 'standard' | 'express'; setShippingMethod: (m: 'standard' | 'express') => void;
};
const CartContext = createContext<CartContextValue | null>(null);
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem('urban-cart-v2');
      if (saved) setItems(JSON.parse(saved));
      const savedCoupon = localStorage.getItem('urban-coupon-v1');
      if (savedCoupon) setCoupon(JSON.parse(savedCoupon));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem('urban-cart-v2', JSON.stringify(items)); }, [items, ready]);
  useEffect(() => { if (ready) { if (coupon) localStorage.setItem('urban-coupon-v1', JSON.stringify(coupon)); else localStorage.removeItem('urban-coupon-v1'); } }, [coupon, ready]);
  const value = useMemo<CartContextValue>(() => ({
    items,
    count: items.reduce((n, i) => n + i.quantity, 0),
    subtotal: items.reduce((n, i) => n + i.quantity * i.priceInr, 0),
    add: (item) => setItems((old) => { const found = old.find((i) => i.variantId === item.variantId); if (found) return old.map((i) => (i.variantId === item.variantId ? { ...i, quantity: Math.min(i.quantity + 1, i.stockCount) } : i)); return [...old, { ...item, quantity: 1 }]; }),
    setQuantity: (id, q) => setItems((old) => old.map((i) => (i.variantId === id ? { ...i, quantity: Math.max(1, Math.min(i.stockCount, Math.floor(q) || 1)) } : i))),
    remove: (id) => setItems((old) => old.filter((i) => i.variantId !== id)),
    clear: () => { setItems([]); setCoupon(null); },
    coupon, setCoupon,
    shippingMethod, setShippingMethod,
  }), [items, coupon, shippingMethod]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart() { const value = useContext(CartContext); if (!value) throw new Error('useCart must be inside CartProvider'); return value; }
