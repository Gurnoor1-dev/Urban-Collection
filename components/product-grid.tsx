import type { CatalogProduct } from '@/lib/catalog';
import { ProductCard } from './product-card';
export function ProductGrid({products}:{products:CatalogProduct[]}){if(!products.length)return <div className="empty"><h3>New pieces are on the way.</h3><p>Check back soon for the next drop.</p></div>;return <div className="grid-products">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div>}
