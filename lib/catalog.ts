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
