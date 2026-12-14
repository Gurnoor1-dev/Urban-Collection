import type { Metadata } from 'next';
import { LegalNav } from '@/components/legal-nav';

export const metadata: Metadata = { title: 'Shipping & delivery policy' };

export default function ShippingPolicyPage() {
  return (
    <main className="shell">
      <div className="page-title"><span className="eyebrow">Policies</span><h1>Shipping &amp; delivery policy.</h1></div>
      <div className="legal-layout">
        <LegalNav />
        <div className="legal-content">
          <h2>Processing time</h2>
          <p>Orders are processed and dispatched within 24–48 hours of confirmation, excluding Sundays and public holidays.</p>
          <h2>Delivery timelines</h2>
          <ul>
            <li><strong>Standard shipping:</strong> 3–6 business days, free on orders above ₹2,499 (₹99 otherwise).</li>
            <li><strong>Express shipping:</strong> 1–2 business days, ₹249 on orders above ₹2,499 (₹348 otherwise).</li>
          </ul>
          <p>Delivery timelines are estimates and may vary due to courier delays, weather, or remote serviceability.</p>
          <h2>Serviceable locations</h2>
          <p>We currently deliver across most pin codes in India. Serviceability and Cash on Delivery availability for your pin code are confirmed automatically at checkout.</p>
          <h2>Order tracking</h2>
          <p>Once your order ships, you&apos;ll receive a tracking number and courier details by email and SMS. You can also track your order anytime from My Orders in your account.</p>
          <h2>Shipping charges</h2>
          <p>Shipping charges, where applicable, are calculated based on your chosen delivery speed and order value, and are shown at checkout before you place your order.</p>
          <h2>Failed or delayed deliveries</h2>
          <p>If a delivery attempt fails, our courier partner will attempt redelivery or hold the package at a nearby facility for pickup. If you haven&apos;t received your order within the estimated window, please <a className="quiet-link" href="/contact">contact our support team</a>.</p>
        </div>
      </div>
    </main>
  );
}
