import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowUpRight, Leaf, ShieldCheck, Users } from 'lucide-react';
import { ResilientImage } from '@/components/resilient-image';

export const metadata: Metadata = { title: 'About us', description: 'The story, mission and manufacturing standards behind Urban Collection.' };

export default function AboutPage() {
  return (
    <main>
      <section className="story shell">
        <div className="story-image">
          <ResilientImage src="/images/studio_terry_hoodie_1797155788397.jpg" fallbackSrc="https://raw.githubusercontent.com/Gurnoor1-dev/Urban-Collection/update/public/images/studio_terry_hoodie_1797155788397.jpg" alt="Urban Collection studio" loading="lazy" />
        </div>
        <div className="story-copy">
          <span className="eyebrow">Our story</span>
          <h2>Built in the studio, worn on the street.</h2>
          <p>Urban Collection started as a small studio experiment: could everyday clothing feel considered without feeling precious? Every piece we make starts with a fabric we actually want to wear — then we build the fit, the stitching and the details around it.</p>
          <p>Years later, we&apos;re still a small team obsessing over gsm weights, pattern blocks and the kind of fit that holds up after fifty washes. No trend chasing — just clothes designed to stay in rotation.</p>
        </div>
      </section>

      <section className="section shell">
        <div className="section-head">
          <div><span className="eyebrow">What we stand for</span><h2>Our mission.</h2></div>
          <p>Three principles guide every product decision we make, from the first sketch to the final stitch.</p>
        </div>
        <div className="testimonial-row">
          <article className="testimonial-card">
            <span className="feature-icon" style={{ marginBottom: 14 }}><Leaf size={18} /></span>
            <strong style={{ fontSize: 15, marginBottom: 8, display: 'block' }}>Fabric quality, first</strong>
            <p>We source heavyweight, long-staple cottons and responsibly milled blends, tested for colourfastness and shrinkage before a single unit goes into production.</p>
          </article>
          <article className="testimonial-card">
            <span className="feature-icon" style={{ marginBottom: 14 }}><Users size={18} /></span>
            <strong style={{ fontSize: 15, marginBottom: 8, display: 'block' }}>Fair manufacturing</strong>
            <p>We work with a small number of audited manufacturing partners, with fair wages and safe working conditions verified through regular on-site visits.</p>
          </article>
          <article className="testimonial-card">
            <span className="feature-icon" style={{ marginBottom: 14 }}><ShieldCheck size={18} /></span>
            <strong style={{ fontSize: 15, marginBottom: 8, display: 'block' }}>Built to last</strong>
            <p>Every style goes through wash and wear testing. If it doesn&apos;t hold its shape after repeated washing, it doesn&apos;t make it to the shop floor.</p>
          </article>
        </div>
      </section>

      <section className="shell" style={{ paddingBottom: 60 }}>
        <div className="newsletter">
          <div>
            <h3>Questions about a product?</h3>
            <p>Our support team is happy to help with fabric, fit or order questions.</p>
          </div>
          <Link href="/contact" className="button light">Contact us <ArrowUpRight size={14} /></Link>
        </div>
      </section>
    </main>
  );
}
