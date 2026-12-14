'use client';
import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

type ReturnReq = { id: string; type: 'return' | 'exchange'; reason: string; desiredSize: string | null; refundMethod: string; status: string; createdAt: string };

const STATUS_LABEL: Record<string, string> = {
  requested: 'Requested', approved: 'Approved', rejected: 'Rejected', pickup_scheduled: 'Pickup scheduled', refunded: 'Refunded', completed: 'Completed', cancelled: 'Cancelled',
};

export function ReturnsList() {
  const [returns, setReturns] = useState<ReturnReq[] | null>(null);

  function load() {
    fetch('/api/returns').then((r) => (r.ok ? r.json() : { returns: [] })).then((d) => setReturns(d.returns || [])).catch(() => setReturns([]));
  }
  useEffect(() => { load(); }, []);

  async function cancel(id: string) {
    await fetch(`/api/returns/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'cancel' }) });
    load();
  }

  if (!returns) return <div className="empty">Loading your requests…</div>;
  if (returns.length === 0) {
    return (
      <div className="empty">
        <span className="empty-icon"><RefreshCw size={22} /></span>
        <h3>No returns or exchanges yet.</h3>
        <p>Start one from any delivered order in your order history.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      {returns.map((r) => (
        <div key={r.id} className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <span className="eyebrow">{r.type === 'return' ? 'Return' : 'Exchange'}{r.desiredSize ? ` → Size ${r.desiredSize}` : ''}</span>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 5 }}>Requested {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
            </div>
            <span className={`status-pill ${r.status}`}>{STATUS_LABEL[r.status] || r.status}</span>
          </div>
          <p className="muted" style={{ fontSize: 12.5, marginTop: 12 }}>{r.reason}</p>
          {r.type === 'return' && <p className="muted" style={{ fontSize: 11 }}>Refund via {r.refundMethod === 'wallet' ? 'store wallet' : 'original payment method'}</p>}
          {r.status === 'requested' && <button className="quiet-link" style={{ marginTop: 10 }} onClick={() => cancel(r.id)}>Cancel request</button>}
        </div>
      ))}
    </div>
  );
}
