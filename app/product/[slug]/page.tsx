import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProduct, getRelatedProducts } from '@/lib/catalog';
import { ProductDetail } from '@/components/product-detail';
import { ProductReviews } from '@/components/product-reviews';
import { ProductGrid } from '@/components/product-grid';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  return { title: product.name, description: product.description };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const related = await getRelatedProducts(product);

  return (
    <main className="shell" style={{ padding: '0 0 60px' }}>
      <div className="breadcrumb">
        <Link href="/">Home</Link><span className="sep">/</span>
        <Link href="/shop">Shop</Link><span className="sep">/</span>
        <Link href={`/shop?category=${encodeURIComponent(product.category)}`}>{product.category}</Link><span className="sep">/</span>
        <span>{product.name}</span>
      </div>

      <div className="pdp-layout">
        <div className="pdp-thumbs">
          {[0, 1, 2].map((i) => (
            <button key={i} type="button" className={`pdp-thumb${i === 0 ? ' active' : ''}`}>
              <Image src={product.imageUrl} alt={`${product.name} view ${i + 1}`} width={80} height={80} unoptimized />
            </button>
          ))}
        </div>
        <div className="pdp-main-image">
          <Image src={product.imageUrl} alt={product.name} fill sizes="(max-width:1000px) 100vw, 45vw" unoptimized priority />
        </div>
        <ProductDetail product={product} />
      </div>

      <div className="section" style={{ maxWidth: 760 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, letterSpacing: '-.01em', marginBottom: 6 }}>Customer reviews</h2>
        <ProductReviews productId={product.id} />
      </div>

      {related.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div><span className="eyebrow">You may also like</span><h2>Complete the look.</h2></div>
          </div>
          <ProductGrid products={related} />
        </section>
      )}
    </main>
  );
}
