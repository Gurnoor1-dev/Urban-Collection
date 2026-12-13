import { eq } from 'drizzle-orm';
import { db, pool } from '../db';
import { products, productVariants } from '../db/schema';
import { SEED_PRODUCTS } from '../src/db/seedData';

async function main(){
  for(const p of SEED_PRODUCTS){
    const values={name:p.name,category:p.category,audience:p.audience,description:p.description,imageUrl:p.imageUrl,priceInr:p.priceInr,compareAtInr:p.compareAtInr??null,fabric:p.fabric??null,fit:p.fit??null,gsm:p.gsm??null,featured:p.featured??false,active:true,updatedAt:new Date()};
    const [existing]=await db.select({id:products.id}).from(products).where(eq(products.slug,p.slug)).limit(1);
    let productId=existing?.id;
    if(existing){await db.update(products).set(values).where(eq(products.id,existing.id));}
    else {const [created]=await db.insert(products).values({...values,slug:p.slug,sku:p.sku}).returning({id:products.id});productId=created?.id;}
    if(!productId)continue;
    for(const color of p.variants){
      for(let i=0;i<p.sizes.length;i++){
        const size=p.sizes[i];
        const stockCount=Math.floor(color.stock/p.sizes.length)+(i<color.stock%p.sizes.length?1:0);
        const colorKey=color.name.replace(/[^a-z0-9]/gi,'').slice(0,6).toUpperCase()||'COLOR';
        await db.insert(productVariants).values({productId,sku:`${p.sku}-${size}-${colorKey}`,colorName:color.name,colorHex:color.hex,size,stockCount}).onConflictDoNothing();
      }
    }
  }
  console.log(`Seeded ${SEED_PRODUCTS.length} catalogue products and their size/colour variants.`);
  await pool.end();
}
main().catch(async error=>{console.error('Seed failed:',error instanceof Error?error.message:'unknown error');await pool.end();process.exit(1);});
