import type { Metadata } from 'next';
import { LegalNav } from '@/components/legal-nav';

export const metadata: Metadata = { title: 'Return, exchange & refund policy' };

export default function ReturnsPolicyPage() {
  return (
    <main className="shell">
      <div className="page-title"><span className="eyebrow">Policies</span><h1>Return, exchange &amp; refund policy.</h1></div>
      <div className="legal-layout">
        <LegalNav />
        <div className="legal-content">
          <h2>Return window</h2>
          <p>You may request a return or size exchange within <strong>7 days</strong> of delivery, directly from the order in your account.</p>
          <h2>Eligibility conditions</h2>
          <ul>
            <li>Items must be unworn, unwashed, and in original condition with tags attached.</li>
            <li>Innerwear, socks, and items marked &ldquo;final sale&rdquo; are not eligible for return or exchange.</li>
            <li>Requests must be raised from a delivered order within the return window.</li>
          </ul>
          <h2>How returns work</h2>
          <p>Submit a request from My Orders, choosing return or exchange and your reason. Once approved, we&apos;ll arrange a free pickup. Items are inspected on arrival at our warehouse before a refund or exchange is processed.</p>
          <h2>Refunds</h2>
          <p>Refunds are issued to your original payment method within 5–7 business days of inspection, or instantly as store wallet credit if you choose that option. Cash on Delivery order refunds are issued as wallet credit or bank transfer.</p>
          <h2>Exchanges</h2>
          <p>Size exchanges are subject to stock availability. If your requested size is unavailable, we&apos;ll offer a refund instead.</p>
          <h2>Damaged or incorrect items</h2>
          <p>If you receive a damaged, defective, or incorrect item, please <a className="quiet-link" href="/contact">contact us</a> within 48 hours of delivery with photos, and we&apos;ll arrange a free replacement or full refund.</p>
        </div>
      </div>
    </main>
  );
}
