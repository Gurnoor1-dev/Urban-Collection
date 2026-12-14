'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';

type Facets = { categories: string[]; sizes: string[]; colors: { name: string; hex: string }[]; fabrics: string[]; maxPrice: number };

export function ShopFilters({ facets, basePath = '/shop' }: { facets: Facets; basePath?: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);

  const category = params.get('category') || '';
  const size = params.get('size') || '';
  const color = params.get('color') || '';
  const fabric = params.get('fabric') || '';
  const maxPrice = params.get('maxPrice') || '';

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (!value || next.get(key) === value) next.delete(key);
    else next.set(key, value);
    router.push(`${basePath}?${next.toString()}`);
  }

  function clearAll() {
    const next = new URLSearchParams(params.toString());
    for (const k of ['category', 'size', 'color', 'fabric', 'maxPrice']) next.delete(k);
    router.push(`${basePath}?${next.toString()}`);
  }

  const active: { key: string; label: string }[] = [];
  if (category) active.push({ key: 'category', label: category });
  if (size) active.push({ key: 'size', label: `Size ${size}` });
  if (color) active.push({ key: 'color', label: color });
  if (fabric) active.push({ key: 'fabric', label: fabric });
  if (maxPrice) active.push({ key: 'maxPrice', label: `Under ₹${Number(maxPrice).toLocaleString('en-IN')}` });

  const body = (
    <>
      <div className="filter-group">
        <h4>Category</h4>
        <div className="filter-chip-row">
          {facets.categories.map((c) => (
            <button key={c} className={`filter-chip${category === c ? ' active' : ''}`} onClick={() => update('category', c)}>{c}</button>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <h4>Size</h4>
        <div className="filter-chip-row">
          {facets.sizes.map((s) => (
            <button key={s} className={`filter-chip${size === s ? ' active' : ''}`} onClick={() => update('size', s)}>{s}</button>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <h4>Colour</h4>
        <div className="filter-swatch-row">
          {facets.colors.map((c) => (
            <button key={c.name} className={`filter-swatch${color === c.name ? ' active' : ''}`} style={{ background: c.hex }} onClick={() => update('color', c.name)} aria-label={c.name} title={c.name} />
          ))}
        </div>
      </div>
      <div className="filter-group">
        <h4>Fabric</h4>
        <div className="filter-check-row">
          {facets.fabrics.map((f) => (
            <label key={f}>
              <input type="checkbox" checked={fabric === f} onChange={() => update('fabric', f)} />
              {f}
            </label>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <h4>Price</h4>
        <input type="range" min={500} max={facets.maxPrice} step={100} value={maxPrice || facets.maxPrice} onChange={(e) => update('maxPrice', e.target.value)} style={{ width: '100%', accentColor: 'var(--ink)' }} />
        <div className="range-row"><span>₹500</span><span>₹{Number(maxPrice || facets.maxPrice).toLocaleString('en-IN')}</span></div>
      </div>
      {active.length > 0 && <button className="quiet-link" style={{ marginTop: 14 }} onClick={clearAll}>Clear all filters</button>}
    </>
  );

  return (
    <>
      {active.length > 0 && (
        <div className="active-filters">
          {active.map((a) => (
            <span key={a.key} className="active-filter-pill">
              {a.label}
              <button onClick={() => update(a.key, '')} aria-label={`Remove ${a.label} filter`}><X size={12} /></button>
            </span>
          ))}
        </div>
      )}
      <div className="sort-bar">
        <button className="filter-drawer-trigger button outline small" onClick={() => setOpen(true)}><SlidersHorizontal size={13} /> Filters</button>
      </div>
      {open && <div className="filter-backdrop" onClick={() => setOpen(false)} />}
      <aside className={`filter-panel${open ? ' open' : ''}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <strong style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '.08em' }}>Filters</strong>
          <button className="filter-drawer-trigger icon-link" onClick={() => setOpen(false)} aria-label="Close filters"><X size={18} /></button>
        </div>
        {body}
      </aside>
    </>
  );
}
