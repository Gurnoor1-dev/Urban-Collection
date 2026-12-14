import type { Metadata } from 'next';
import { LegalNav } from '@/components/legal-nav';

export const metadata: Metadata = { title: 'Privacy policy' };

export default function PrivacyPolicyPage() {
  return (
    <main className="shell">
      <div className="page-title"><span className="eyebrow">Policies</span><h1>Privacy policy.</h1><p>Last updated {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
      <div className="legal-layout">
        <LegalNav />
        <div className="legal-content">
          <h2>Information we collect</h2>
          <p>We collect information you provide directly — such as your name, email, phone number, shipping addresses, and order history — along with information collected automatically, such as device and browsing data, to operate and improve our store.</p>
          <h2>How we use your information</h2>
          <ul>
            <li>To process and deliver your orders, and communicate order updates.</li>
            <li>To manage your account, wishlist, saved addresses and wallet.</li>
            <li>To respond to support requests and improve our products and service.</li>
            <li>To send order-related communication and, with your consent, marketing updates.</li>
          </ul>
          <h2>Payment information</h2>
          <p>Payments are processed securely through Razorpay. We do not store your card, UPI, or net banking credentials on our servers — all payment data is handled directly by our PCI-DSS compliant payment partner.</p>
          <h2>Cookies</h2>
          <p>We use essential cookies to keep you signed in and remember your cart, and analytics cookies to understand how our site is used. You can control cookie preferences through your browser settings.</p>
          <h2>Data sharing</h2>
          <p>We share information only with trusted service providers who help us operate our store — such as payment processors, couriers, and hosting providers — and only to the extent necessary to provide their service to us.</p>
          <h2>Data security</h2>
          <p>We use industry-standard safeguards, including encryption in transit and restricted access controls, to protect your personal information.</p>
          <h2>Your rights</h2>
          <p>You can access, update, or delete your personal information at any time from your account, or by contacting our support team.</p>
          <h2>Contact us</h2>
          <p>For privacy questions, reach us at <a className="quiet-link" href="/contact">our contact page</a> or email privacy@urbancollection.example.</p>
        </div>
      </div>
    </main>
  );
}
