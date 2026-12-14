'use client';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
export type CartItem = { productId: string; slug?: string; variantId: string; name: string; imageUrl: string; priceInr: number; sku: string; colorName: string; size: string; quantity: number; stockCount: number };
type CartContextValue = { items: CartItem[]; count: number; subtotal: number; add: (item: Omit<CartItem,'quantity'>) => void; setQuantity: (variantId: string, quantity: number) => void; remove: (variantId: string) => void; clear: () => void };
const CartContext = createContext<CartContextValue | null>(null);
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items,setItems]=useState<CartItem[]>([]); const [ready,setReady]=useState(false);
  useEffect(()=>{try{const saved=localStorage.getItem('urban-cart-v2');if(saved)setItems(JSON.parse(saved));}catch{}setReady(true);},[]);
  useEffect(()=>{if(ready)localStorage.setItem('urban-cart-v2',JSON.stringify(items));},[items,ready]);
  const value=useMemo<CartContextValue>(()=>({items,count:items.reduce((n,i)=>n+i.quantity,0),subtotal:items.reduce((n,i)=>n+i.quantity*i.priceInr,0),add:(item)=>setItems(old=>{const found=old.find(i=>i.variantId===item.variantId);if(found)return old.map(i=>i.variantId===item.variantId?{...i,quantity:Math.min(i.quantity+1,i.stockCount)}:i);return [...old,{...item,quantity:1}]}),setQuantity:(id,q)=>setItems(old=>old.map(i=>i.variantId===id?{...i,quantity:Math.max(1,Math.min(i.stockCount,Math.floor(q)||1))}:i)),remove:(id)=>setItems(old=>old.filter(i=>i.variantId!==id)),clear:()=>setItems([])}),[items]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart(){const value=useContext(CartContext);if(!value)throw new Error('useCart must be inside CartProvider');return value;}
