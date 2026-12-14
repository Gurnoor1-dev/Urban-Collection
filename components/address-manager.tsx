'use client';
import { useEffect, useState } from 'react';
import { MapPin, Pencil, Plus, Star, Trash2 } from 'lucide-react';

type Address = { id: string; label: string; fullName: string; phone: string; line1: string; line2: string | null; city: string; state: string; postalCode: string; country: string; isDefault: boolean };
const EMPTY = { label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India', isDefault: false };

export function AddressManager() {
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function load() {
    fetch('/api/addresses').then((r) => (r.ok ? r.json() : { addresses: [] })).then((d) => setAddresses(d.addresses || [])).catch(() => setAddresses([]));
  }
  useEffect(() => { load(); }, []);

  function startEdit(a?: Address) {
    setForm(a ? { label: a.label, fullName: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2 || '', city: a.city, state: a.state, postalCode: a.postalCode, country: a.country, isDefault: a.isDefault } : EMPTY);
    setEditing(a ? a.id : 'new');
    setError('');
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const isNew = editing === 'new';
      const res = await fetch(isNew ? '/api/addresses' : `/api/addresses/${editing}`, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save this address.');
      setEditing(null);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setAddresses((old) => old?.filter((a) => a.id !== id) || null);
    await fetch(`/api/addresses/${id}`, { method: 'DELETE' });
  }

  async function makeDefault(id: string) {
    await fetch(`/api/addresses/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isDefault: true }) });
    load();
  }

  if (!addresses) return <div className="empty">Loading your addresses…</div>;

  if (editing) {
    return (
      <form className="form-card" onSubmit={save}>
        <span className="eyebrow">{editing === 'new' ? 'Add a new address' : 'Edit address'}</span>
        <div className="two-col" style={{ marginTop: 14 }}>
          <div className="field"><label>Label</label><input required value={form.label} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))} placeholder="Home, Office…" /></div>
          <div className="field"><label>Full name</label><input required value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} /></div>
        </div>
        <div className="field"><label>Phone</label><input required value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} /></div>
        <div className="field"><label>Address line 1</label><input required value={form.line1} onChange={(e) => setForm((f) => ({ ...f, line1: e.target.value }))} /></div>
        <div className="field"><label>Address line 2 (optional)</label><input value={form.line2} onChange={(e) => setForm((f) => ({ ...f, line2: e.target.value }))} /></div>
        <div className="two-col">
          <div className="field"><label>City</label><input required value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} /></div>
          <div className="field"><label>State</label><input required value={form.state} onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))} /></div>
        </div>
        <div className="field"><label>PIN code</label><input required pattern="[0-9]{6}" value={form.postalCode} onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))} /></div>
        <label className="checkbox-row"><input type="checkbox" checked={form.isDefault} onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))} /> Set as default address</label>
        {error && <div className="notice error" style={{ margin: '12px 0' }}>{error}</div>}
        <div className="button-row" style={{ marginTop: 14 }}>
          <button className="button small" disabled={busy}>{busy ? 'Saving…' : 'Save address'}</button>
          <button type="button" className="button outline small" onClick={() => setEditing(null)}>Cancel</button>
        </div>
      </form>
    );
  }

  return (
    <div>
      <button className="button small" onClick={() => startEdit()} style={{ marginBottom: 18 }}><Plus size={13} /> Add new address</button>
      {addresses.length === 0 ? (
        <div className="empty"><span className="empty-icon"><MapPin size={22} /></span><h3>No saved addresses.</h3><p>Add one to speed up checkout.</p></div>
      ) : (
        <div className="option-grid">
          {addresses.map((a) => (
            <div key={a.id} className="option-card" style={{ cursor: 'default' }}>
              {a.isDefault && <span className="option-tag badge badge-outline">Default</span>}
              <h4>{a.label}</h4>
              <p>{a.fullName}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{a.city}, {a.state} {a.postalCode}<br />{a.phone}</p>
              <div className="option-card-actions">
                <button onClick={() => startEdit(a)}><Pencil size={11} style={{ marginRight: 4 }} />Edit</button>
                {!a.isDefault && <button onClick={() => makeDefault(a.id)}><Star size={11} style={{ marginRight: 4 }} />Set default</button>}
                <button onClick={() => remove(a.id)}><Trash2 size={11} style={{ marginRight: 4 }} />Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
