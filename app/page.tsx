import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, PackageCheck, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
import { getCatalog } from '@/lib/catalog';
import { CATEGORY_SHOWCASE } from '@/lib/categories';
import { ProductGrid } from '@/components/product-grid';
import { ResilientImage } from '@/components/resilient-image';
import { StarRating } from '@/components/star-rating';
import { NewsletterForm } from '@/components/newsletter-form';

export const dynamic = 'force-dynamic';

const TESTIMONIALS = [
  { quote: 'The terry hoodie is the first one I’ve owned that still looks new after a year of near-daily wear. The fit is exactly as described.', name: 'Aarav S.', detail: 'Verified buyer · Hoodies' },
  { quote: 'Ordered the utility cargos for a trip and they’ve become my go-to. Great pockets, honest sizing, and they arrived two days early.', name: 'Kunal M.', detail: 'Verified buyer · Cargos' },
  { quote: 'Customer support helped me exchange a size within minutes. The denim fits perfectly now and the fabric feels genuinely premium.', name: 'Rohit D.', detail: 'Verified buyer · Denim' },
];

export default async function HomePage() {
  const all = await getCatalog();
  const featured = (all.filter((p) => p.featured).length ? all.filter((p) => p.featured) : all).slice(0, 8);
  const newArrivals = [...all].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 8);
  const onOffer = all.filter((p) => p.compareAtInr).slice(0, 4);

  return (
    <main>
      <section className="hero shell">
        <div className="hero-frame">
          <ResilientImage
            className="hero-image"
            src="/images/studio_utility_cargo_1797155790063.jpg"
            fallbackSrc="https://raw.githubusercontent.com/Gurnoor1-dev/Urban-Collection/update/public/images/studio_utility_cargo_1797155790063.jpg"
            alt="Urban Collection utility streetwear"
            fetchPriority="high"
          />
          <div className="hero-overlay" />
          <div className="hero-content">
            <span className="eyebrow">New season · Everyday uniform</span>
            <h1>Wear your<br />own way.</h1>
            <p>Considered essentials, honest textures and silhouettes that move with you. Made to be worn on repeat.</p>
            <div className="hero-actions">
              <Link href="/shop" className="button light">Shop new arrivals <ArrowUpRight size={15} /></Link>
              <Link href="/lookbook" className="button outline-light">View lookbook</Link>
            </div>
            <div className="trust-row">
              <div><Truck size={14} /> Free shipping over ₹2,499</div>
              <div><RefreshCw size={14} /> 7-day returns</div>
              <div><ShieldCheck size={14} /> Secure checkout</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section shell section-tight">
        <div className="section-head">
          <div>
            <span className="eyebrow">Shop by category</span>
            <h2>Find your fit, fast.</h2>
          </div>
        </div>
        <div className="category-row">
          {CATEGORY_SHOWCASE.map((c) => (
            <Link key={c.category} href={`/shop?category=${encodeURIComponent(c.category)}`} className="category-tile">
              <Image src={c.image} alt={c.label} fill sizes="(max-width:900px) 50vw, 25vw" unoptimized />
              <span className="category-label"><strong>{c.label}</strong><span>{c.blurb}</span></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section shell">
        <div className="section-head">
          <div>
            <span className="eyebrow">Fresh off the line</span>
            <h2>New arrivals.</h2>
          </div>
          <div>
            <p>The latest additions to the edit — heavyweight tees to utility layers, designed around comfort and quality.</p>
            <Link className="text-link" href="/shop?sort=newest">View all new arrivals <ArrowUpRight size={13} /></Link>
          </div>
        </div>
        <ProductGrid products={newArrivals} />
      </section>

      {onOffer.length > 0 && (
        <section className="section shell section-tight">
          <div className="section-head">
            <div>
              <span className="eyebrow">For a limited time</span>
              <h2>Season offers.</h2>
            </div>
            <Link className="text-link" href="/shop?sort=discount">Shop the sale <ArrowUpRight size={13} /></Link>
          </div>
          <ProductGrid products={onOffer} />
        </section>
      )}

      <section className="shell">
        <div className="feature-strip">
          <div className="feature"><span className="feature-icon"><PackageCheck size={18} /></span><div><strong>Thoughtful construction</strong><span>Fabric-first, detail-led pieces</span></div></div>
          <div className="feature"><span className="feature-icon"><RefreshCw size={18} /></span><div><strong>Made to be reworn</strong><span>Everyday fits, lasting comfort</span></div></div>
          <div className="feature"><span className="feature-icon"><ShieldCheck size={18} /></span><div><strong>Secure checkout</strong><span>UPI, cards, net banking &amp; COD</span></div></div>
        </div>
      </section>

      <section className="story shell">
        <div className="story-image">
          <ResilientImage src="/images/studio_textured_polo_1797155788668.jpg" fallbackSrc="https://raw.githubusercontent.com/Gurnoor1-dev/Urban-Collection/update/public/images/studio_textured_polo_1797155788668.jpg" alt="Textured knitwear from Urban Collection" loading="lazy" />
        </div>
        <div className="story-copy">
          <span className="eyebrow">A little less ordinary</span>
          <h2>Good clothes.<br />No noise.</h2>
          <p>Urban Collection is rooted in the places we know and the people who keep moving. We make versatile pieces with thoughtful fits, tactile fabrics and details that feel right long after the first wear.</p>
          <Link className="button" href="/about" style={{ marginTop: 18 }}>Our story <ArrowUpRight size={15} /></Link>
        </div>
      </section>

      <section className="section shell section-tight">
        <div className="section-head">
          <div>
            <span className="eyebrow">Trending collections</span>
            <h2>Most loved, right now.</h2>
          </div>
          <Link className="text-link" href="/lookbook">See the lookbook <ArrowUpRight size={13} /></Link>
        </div>
        <ProductGrid products={featured} />
      </section>

      <section className="section shell section-tight">
        <div className="section-head">
          <div>
            <span className="eyebrow">From the community</span>
            <h2>What people are wearing.</h2>
          </div>
        </div>
        <div className="testimonial-row">
          {TESTIMONIALS.map((t) => (
            <article className="testimonial-card" key={t.name}>
              <StarRating value={5} />
              <p>&ldquo;{t.quote}&rdquo;</p>
              <strong>{t.name}</strong>
              <span>{t.detail}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="shell" style={{ paddingBottom: 60 }}>
        <div className="newsletter">
          <div>
            <h3>Get the next drop first.</h3>
            <p>New arrivals, restocks and seasonal offers — straight to your inbox, no spam.</p>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </main>
  );
}
