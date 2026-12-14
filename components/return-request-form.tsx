'use client';
import { useState } from 'react';

type Item = { id: string; productName: string; size: string; colorName: string };

export function ReturnRequestForm({ orderId, items, onDone }: { orderId: string; items: Item[]; onDone?: () => void }) {
  const [form, setForm] = useState({ orderItemId: items[0]?.id || '', type: 'return' as 'return' | 'exchange', reason: '', desiredSize: '', refundMethod: 'original_payment' as 'original_payment' | 'wallet' });
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('busy');
    setErrorMsg('');
    try {
      const res = await fetch('/api/returns', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId, ...form, desiredSize: form.type === 'exchange' ? form.desiredSize : undefined }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit your request.');
      setStatus('done');
      onDone?.();
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    }
  }

  if (status === 'done') return <div className="notice success">Your request has been submitted. Track its progress from the Returns page.</div>;

  return (
    <form onSubmit={submit} className="stack-gap-sm">
      <div className="field">
        <label>Item</label>
        <select value={form.orderItemId} onChange={(e) => setForm((f) => ({ ...f, orderItemId: e.target.value }))}>
          {items.map((i) => <option key={i.id} value={i.id}>{i.productName} — {i.colorName} / {i.size}</option>)}
        </select>
      </div>
      <div className="field">
        <label>Request type</label>
        <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as 'return' | 'exchange' }))}>
          <option value="return">Return for refund</option>
          <option value="exchange">Exchange for a different size</option>
        </select>
      </div>
      {form.type === 'exchange' && (
        <div className="field"><label>Desired size</label><input value={form.desiredSize} onChange={(e) => setForm((f) => ({ ...f, desiredSize: e.target.value }))} required /></div>
      )}
      {form.type === 'return' && (
        <div className="field">
          <label>Refund method</label>
          <select value={form.refundMethod} onChange={(e) => setForm((f) => ({ ...f, refundMethod: e.target.value as 'original_payment' | 'wallet' }))}>
            <option value="original_payment">Original payment method</option>
            <option value="wallet">Store wallet credit (instant)</option>
          </select>
        </div>
      )}
      <div className="field"><label>Reason</label><textarea required minLength={5} rows={3} value={form.reason} onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))} /></div>
      {status === 'error' && <div className="notice error">{errorMsg}</div>}
      <button className="button small" disabled={status === 'busy'}>{status === 'busy' ? 'Submitting…' : 'Submit request'}</button>
    </form>
  );
}
