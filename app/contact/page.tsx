import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { ContactForm } from '@/components/contact-form';

export const metadata: Metadata = { title: 'Contact us', description: 'Get in touch with Urban Collection customer support.' };

export default function ContactPage() {
  return (
    <main className="shell">
      <div className="page-title">
        <span className="eyebrow">We&apos;re here to help</span>
        <h1>Contact us.</h1>
        <p>Questions about an order, fit, or fabric? Reach out — our team typically replies within one business day.</p>
      </div>
      <div className="contact-grid">
        <ContactForm />
        <div>
          <div className="contact-detail-row">
            <span className="contact-icon"><Mail size={16} /></span>
            <div><strong style={{ display: 'block', fontSize: 13 }}>Email</strong><span className="muted" style={{ fontSize: 13 }}>support@urbancollection.example</span></div>
          </div>
          <div className="contact-detail-row">
            <span className="contact-icon"><Phone size={16} /></span>
            <div><strong style={{ display: 'block', fontSize: 13 }}>Phone</strong><span className="muted" style={{ fontSize: 13 }}>+91 11 4567 8900 (Mon–Sat)</span></div>
          </div>
          <div className="contact-detail-row">
            <span className="contact-icon"><MapPin size={16} /></span>
            <div><strong style={{ display: 'block', fontSize: 13 }}>Studio &amp; flagship store</strong><span className="muted" style={{ fontSize: 13 }}>14 Lodhi Industrial Estate, New Delhi 110003, India</span></div>
          </div>
          <div className="contact-detail-row">
            <span className="contact-icon"><Clock size={16} /></span>
            <div><strong style={{ display: 'block', fontSize: 13 }}>Support hours</strong><span className="muted" style={{ fontSize: 13 }}>Monday – Saturday, 10am – 7pm IST</span></div>
          </div>
        </div>
      </div>
    </main>
  );
}
