'use client';
import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('busy');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Newsletter subscriber', email, subject: 'Newsletter signup', message: `Please add ${email} to the newsletter list.` }),
      });
      if (!res.ok) throw new Error();
      setStatus('done');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'done') return <p style={{ color: '#d9d7cb', fontSize: 13 }}>You&apos;re on the list — watch your inbox for the next drop.</p>;

  return (
    <form className="newsletter-form" onSubmit={submit}>
      <input type="email" required placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email address" />
      <button className="button light" disabled={status === 'busy'}>{status === 'busy' ? 'Joining…' : <>Join <ArrowUpRight size={14} /></>}</button>
    </form>
  );
}
