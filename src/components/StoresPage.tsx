import { useState, type FormEvent } from 'react';
import { Calendar, Check, Clock, MapPin, Phone, Scissors } from 'lucide-react';
import { motion } from 'motion/react';
import { EASE_EDITORIAL, EditorialReveal } from './MotionPrimitives.tsx';

const STORES = [
  {
    name: 'Karnal Sector 12 Flagship',
    city: 'Karnal, Haryana',
    address: 'SCO 42, Ground Floor, Sector 12 Commercial Market, Karnal, HR 132001',
    hours: 'Daily · 10:30 AM – 9:00 PM IST',
    phone: '+91 184 402 8840',
    services: [
      'Full 24-piece studio archive & size run',
      'Complimentary in-house trouser hemming within 45 mins',
      '2-hour online order studio pickup desk',
    ],
  },
  {
    name: 'Pehowa Main Bazaar Studio',
    city: 'Pehowa, Haryana',
    address: 'Plot 18, Kurukshetra Road, Near Main Bazaar, Pehowa, HR 136128',
    hours: 'Daily · 10:00 AM – 8:30 PM IST',
    phone: '+91 174 122 4910',
    services: [
      'Origin studio & teen streetwear styling bar',
      'Same-day runner dispatch to Kurukshetra & Kaithal',
      'Private fitting room reservations & easy exchanges',
    ],
  },
];

export function StoresPage() {
  const [storeName, setStoreName] = useState(STORES[0].name);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setConfirmation(null);
    if (!customerName.trim() || !customerPhone.trim() || !preferredDate) {
      setError('Please enter your name, mobile number, and preferred date.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeName,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          preferredDate,
          notes: notes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not book fitting.');
      setConfirmation(
        `Fitting reserved at ${storeName} for ${preferredDate}. Our studio stylist will confirm on ${customerPhone}.`,
      );
      setCustomerName('');
      setCustomerPhone('');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="border-b border-line pb-10">
        <p className="text-sm text-muted">
          Physical Flagships · Haryana, India
        </p>
        <h1
          className="mt-3 font-display font-bold uppercase leading-[0.95] text-ink"
          style={{
            fontSize: 'clamp(2.75rem, 6vw, 5rem)',
            textWrap: 'balance',
          }}
        >
          Visit Us in Pehowa &amp; Karnal.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
          Experience the weight of 300 GSM combed cotton and shuttle-loomed denim in person.
          Both Haryana studios offer complimentary fit adjustments and express online order
          collection.
        </p>
      </div>

      {/* Store Cards Grid */}
      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {STORES.map((store, idx) => (
          <motion.article
            key={store.name}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
            className="flex flex-col justify-between border border-line bg-surface p-7 sm:p-9 transition-colors hover:border-ink/40"
          >
            <div>
              <p className="font-mono text-xs text-muted">
                0{idx + 1}. {store.city}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase text-ink">
                {store.name}
              </h2>

              <div className="mt-6 space-y-3 text-sm text-ink/85">
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 text-rust shrink-0" />
                  <span>{store.address}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-olive shrink-0" />
                  <span>{store.hours}</span>
                </p>
                <p className="flex items-center gap-3 font-mono text-xs">
                  <Phone className="h-4 w-4 text-olive shrink-0" />
                  <span>{store.phone}</span>
                </p>
              </div>

              <div className="mt-6 border-t border-line pt-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  In-Studio Services
                </p>
                <ul className="mt-3 space-y-2 text-sm text-muted">
                  {store.services.map((srv) => (
                    <li key={srv} className="flex items-start gap-2.5">
                      <Scissors className="mt-0.5 h-3.5 w-3.5 text-rust shrink-0" />
                      <span>{srv}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 border-t border-line pt-5">
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setStoreName(store.name);
                  document
                    .getElementById('booking-form')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="min-h-[44px] border border-ink px-5 text-sm text-ink hover:bg-ink hover:text-surface transition-colors cursor-pointer"
              >
                Reserve Fitting at {store.city.split(',')[0]}
              </motion.button>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Studio Fitting Appointment Form (Persisted to PostgreSQL) */}
      <EditorialReveal>
        <section
          id="booking-form"
          className="mt-16 grid grid-cols-1 gap-10 border-t border-line pt-14 lg:grid-cols-12"
        >
        <div className="lg:col-span-5">
          <p className="font-mono text-xs text-muted">Private Styling</p>
          <h2 className="mt-2 font-display text-3xl font-bold uppercase text-ink sm:text-4xl">
            Book a Studio Fitting
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Reserve specific sizes or drop pieces ahead of your visit to our Pehowa or
            Karnal showroom. We will press and hold your curated rail before you arrive.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="border border-line bg-surface p-6 sm:p-8 lg:col-span-7 space-y-5"
        >
          {confirmation && (
            <div className="flex items-start gap-2.5 border border-olive bg-canvas p-4 text-sm text-ink">
              <Check className="mt-0.5 h-4 w-4 text-olive shrink-0" />
              <span>{confirmation}</span>
            </div>
          )}
          {error && (
            <div className="border border-rust bg-canvas p-4 text-sm text-rust">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-muted">Choose Showroom</span>
              <select
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] border border-line bg-canvas px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
              >
                {STORES.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-muted">Your Name</span>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Kabir Gill"
                className="mt-1.5 w-full min-h-[44px] border border-line bg-canvas px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-muted">Mobile Number</span>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91 98120 00000"
                className="mt-1.5 w-full min-h-[44px] border border-line bg-canvas px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-muted">Preferred Date</span>
              <div className="relative mt-1.5">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full min-h-[44px] border border-line bg-canvas pl-10 pr-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-muted">
                Garments or Sizes to Hold (Optional)
              </span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Aravalli Twill Overshirt in L, Doab Cargo in 32"
                className="mt-1.5 w-full border border-line bg-canvas p-3 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="hover-curtain-btn min-h-[48px] bg-rust px-7 text-sm font-medium text-surface hover:bg-rust-dark transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Reserving Slot...' : 'Confirm Studio Fitting'}
          </button>
        </form>
      </section>
      </EditorialReveal>
    </div>
  );
}
