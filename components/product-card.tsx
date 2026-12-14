'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import type { CatalogProduct } from '@/lib/catalog';
import { useCart } from './cart-provider';
import { WishlistButton } from './wishlist-button';
export function ProductCard({product}:{product:CatalogProduct}){
 const {add}=useCart();const available=useMemo(()=>product.variants.filter(v=>v.stockCount>0),[product.variants]);const [variantId,setVariantId]=useState(available[0]?.id||'');const [added,setAdded]=useState(false);const selected=available.find(v=>v.id===variantId)||available[0];
 return <article className="product-card"><Link href={`/product/${product.slug}`} className="product-photo"><Image src={product.imageUrl} alt={product.name} fill sizes="(max-width:640px) 50vw, (max-width:900px) 33vw, 25vw" unoptimized/><span className="product-tag">{product.featured?'Featured':product.category}</span><span className="product-photo-arrow"><ArrowUpRight size={17}/></span></Link><WishlistButton productId={product.id}/><div className="product-info"><div><div className="product-name">{product.name}</div><div className="product-meta">{product.fit||product.category} · {product.gsm||'Everyday essential'}</div></div><div className="product-price">₹{product.priceInr.toLocaleString('en-IN')}{product.compareAtInr&&<span className="old-price">₹{product.compareAtInr.toLocaleString('en-IN')}</span>}</div></div><div className="product-actions">{available.length>0?<><select aria-label="Choose colour and size" value={variantId} onChange={e=>setVariantId(e.target.value)}>{available.map(v=><option key={v.id} value={v.id}>{v.colorName} / {v.size}</option>)}</select><button className="button small" onClick={()=>{if(!selected)return;add({productId:product.id,slug:product.slug,variantId:selected.id,name:product.name,imageUrl:product.imageUrl,priceInr:product.priceInr,sku:selected.sku,colorName:selected.colorName,size:selected.size,stockCount:selected.stockCount});setAdded(true);setTimeout(()=>setAdded(false),1400)}}><ShoppingBag size={13}/>{added?'Added':'Add to bag'}</button></>:<span className="muted" style={{fontSize:11}}>Out of stock</span>}</div></article>
}
