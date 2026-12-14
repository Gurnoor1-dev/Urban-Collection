'use client';
import { useState } from 'react';

export function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('busy');
    setErrorMsg('');
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send your message.');
      setStatus('done');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    }
  }

  if (status === 'done') return <div className="notice success">Thanks for reaching out — our team will reply within 1 business day.</div>;

  return (
    <form onSubmit={submit} className="form-card">
      <div className="two-col">
        <div className="field"><label>Your name</label><input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
        <div className="field"><label>Email address</label><input required type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} /></div>
      </div>
      <div className="two-col">
        <div className="field"><label>Phone (optional)</label><input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} /></div>
        <div className="field"><label>Subject</label><input required value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} /></div>
      </div>
      <div className="field"><label>Message</label><textarea required rows={5} minLength={10} value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} /></div>
      {status === 'error' && <div className="notice error" style={{ marginBottom: 14 }}>{errorMsg}</div>}
      <button className="button" disabled={status === 'busy'}>{status === 'busy' ? 'Sending…' : 'Send message'}</button>
    </form>
  );
}
