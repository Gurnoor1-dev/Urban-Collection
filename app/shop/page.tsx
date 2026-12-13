import { getCatalog } from '@/lib/catalog';import { ProductGrid } from '@/components/product-grid';
export const dynamic='force-dynamic';
export default async function ShopPage(){const products=await getCatalog();return <main className="shell"><div className="page-title"><span className="eyebrow">The collection</span><h1>Everyday, elevated.</h1><p>Easy layers, considered fits and hardworking essentials. Find the pieces that become your uniform.</p></div><ProductGrid products={products}/></main>}
