import type { Metadata } from 'next';
import { LegalNav } from '@/components/legal-nav';

export const metadata: Metadata = { title: 'Terms & conditions' };

export default function TermsPage() {
  return (
    <main className="shell">
      <div className="page-title"><span className="eyebrow">Policies</span><h1>Terms &amp; conditions.</h1><p>Last updated {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
      <div className="legal-layout">
        <LegalNav />
        <div className="legal-content">
          <h2>Acceptance of terms</h2>
          <p>By accessing or using Urban Collection, you agree to be bound by these terms and conditions, along with our Privacy Policy and Return &amp; Refund Policy.</p>
          <h2>Use of the site</h2>
          <p>You agree to use this site only for lawful purposes and not to attempt unauthorized access to our systems, interfere with site operation, or misuse promotional codes or offers.</p>
          <h2>Products and pricing</h2>
          <p>We make reasonable efforts to display product colours, fabrics and details accurately. Prices are listed in Indian Rupees (INR) and are inclusive of applicable taxes unless stated otherwise. We reserve the right to correct pricing errors and cancel orders affected by them, with a full refund.</p>
          <h2>Orders and payment</h2>
          <p>Placing an order is an offer to purchase, which we may accept or decline. Payment is processed securely via Razorpay or collected as Cash on Delivery where available. Orders are confirmed only once payment is authorized or, for Cash on Delivery, once placed.</p>
          <h2>Account responsibility</h2>
          <p>You are responsible for maintaining the confidentiality of your account credentials and for all activity under your account.</p>
          <h2>Intellectual property</h2>
          <p>All content on this site, including designs, images, logos and text, is the property of Urban Collection and may not be reproduced without permission.</p>
          <h2>Limitation of liability</h2>
          <p>Urban Collection is not liable for indirect or consequential damages arising from use of this site or our products, to the fullest extent permitted by law.</p>
          <h2>Governing law</h2>
          <p>These terms are governed by the laws of India, and any disputes are subject to the exclusive jurisdiction of the courts of New Delhi.</p>
          <h2>Changes to these terms</h2>
          <p>We may update these terms from time to time. Continued use of the site after changes constitutes acceptance of the revised terms.</p>
        </div>
      </div>
    </main>
  );
}
