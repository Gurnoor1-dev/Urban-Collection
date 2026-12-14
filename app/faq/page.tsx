import type { Metadata } from 'next';
import { LegalNav } from '@/components/legal-nav';

export const metadata: Metadata = { title: 'FAQ', description: 'Answers to common questions about sizing, shipping, payments and care.' };

const FAQS = [
  { q: 'How do I find my size?', a: 'Every product page includes a size chart with body measurements in inches. We recommend measuring a well-fitting garment you already own and comparing it to our chart. If you’re between sizes, we suggest sizing up for a relaxed fit.' },
  { q: 'How long does delivery take?', a: 'Standard delivery takes 3–6 business days and express delivery takes 1–2 business days, depending on your location. You’ll receive tracking details by email and SMS once your order ships.' },
  { q: 'Do you offer Cash on Delivery?', a: 'Yes — Cash on Delivery is available for orders up to ₹15,000 across most serviceable pin codes. You can select it at checkout alongside UPI, cards and net banking.' },
  { q: 'How do I return or exchange an item?', a: 'You can request a return or size exchange from any delivered order in My Orders, within 7 days of delivery. Once approved, we’ll arrange a pickup and process your refund or exchange after inspection.' },
  { q: 'How should I care for my Urban Collection pieces?', a: 'Machine wash cold with like colours, avoid bleach, and tumble dry low. Specific care instructions are listed on each product page and on the garment’s care label.' },
  { q: 'What payment methods do you accept?', a: 'We accept UPI, all major credit and debit cards, net banking, and Cash on Delivery for eligible orders.' },
  { q: 'Can I change my order after placing it?', a: 'Orders are processed quickly, so changes aren’t guaranteed. Contact our support team right away and we’ll do our best to help before it ships.' },
  { q: 'How do I track my order?', a: 'Visit My Orders in your account and open any order to see live tracking, courier details and delivery status.' },
];

export default function FaqPage() {
  return (
    <main className="shell">
      <div className="page-title"><span className="eyebrow">Support</span><h1>Frequently asked questions.</h1><p>Can’t find what you’re looking for? <a className="quiet-link" href="/contact">Contact our support team</a>.</p></div>
      <div className="legal-layout">
        <LegalNav />
        <div className="legal-content accordion">
          {FAQS.map((f) => (
            <details key={f.q} className="accordion-item">
              <summary>{f.q}</summary>
              <div className="accordion-body">{f.a}</div>
            </details>
          ))}
        </div>
      </div>
    </main>
  );
}
