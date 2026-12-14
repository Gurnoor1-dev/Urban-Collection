import { and, eq, desc } from 'drizzle-orm';
import { db } from '@/db';
import { products, productVariants } from '@/db/schema';
export type CatalogProduct = typeof products.$inferSelect & { variants: (typeof productVariants.$inferSelect)[] };
export async function getCatalog(featuredOnly = false): Promise<CatalogProduct[]> {
  const rows = await db.select({ product: products, variant: productVariants }).from(products).leftJoin(productVariants, eq(products.id, productVariants.productId)).where(featuredOnly ? and(eq(products.active,true),eq(products.featured,true)) : eq(products.active,true)).orderBy(desc(products.featured),desc(products.createdAt));
  const map = new Map<string,CatalogProduct>();
  for (const row of rows) { let item=map.get(row.product.id); if(!item){item={...row.product,variants:[]};map.set(row.product.id,item);} if(row.variant)item.variants.push(row.variant); }
  return [...map.values()];
}
export async function getProduct(slug:string) { const [p]=await db.select().from(products).where(and(eq(products.slug,slug),eq(products.active,true))).limit(1); if(!p)return null; const variants=await db.select().from(productVariants).where(eq(productVariants.productId,p.id));return {...p,variants}; }

export async function searchCatalog(query: string): Promise<CatalogProduct[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const all = await getCatalog();
  return all.filter((p) =>
    p.name.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q) ||
    p.audience.toLowerCase().includes(q) ||
    (p.fabric || '').toLowerCase().includes(q) ||
    (p.fit || '').toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q)
  );
}

export async function getRelatedProducts(product: CatalogProduct, limit = 4): Promise<CatalogProduct[]> {
  const all = await getCatalog();
  return all
    .filter((p) => p.id !== product.id && (p.category === product.category || p.audience === product.audience))
    .slice(0, limit);
}

export function getFilterFacets(products: CatalogProduct[]) {
  const categories = new Set<string>();
  const sizes = new Set<string>();
  const colors = new Map<string, string>();
  const fabrics = new Set<string>();
  let maxPrice = 0;
  for (const p of products) {
    categories.add(p.category);
    if (p.fabric) fabrics.add(p.fabric);
    if (p.priceInr > maxPrice) maxPrice = p.priceInr;
    for (const v of p.variants) {
      sizes.add(v.size);
      if (!colors.has(v.colorName)) colors.set(v.colorName, v.colorHex);
    }
  }
  const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
  return {
    categories: [...categories].sort(),
    sizes: [...sizes].sort((a, b) => {
      const ia = sizeOrder.indexOf(a); const ib = sizeOrder.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1; if (ib === -1) return -1;
      return ia - ib;
    }),
    colors: [...colors.entries()].map(([name, hex]) => ({ name, hex })),
    fabrics: [...fabrics].sort(),
    maxPrice: Math.ceil(maxPrice / 500) * 500 || 5000,
  };
}
