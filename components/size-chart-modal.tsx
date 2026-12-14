'use client';
import { useState } from 'react';
import { X } from 'lucide-react';

const TOP_ROWS = [
  ['XS', '34', '26', '64'],
  ['S', '36', '27', '66'],
  ['M', '38', '28', '68'],
  ['L', '40', '29', '70'],
  ['XL', '42', '30', '72'],
  ['XXL', '44', '31', '74'],
];
const BOTTOM_ROWS = [
  ['28', '28', '38', '101'],
  ['30', '30', '39', '102'],
  ['32', '32', '40', '103'],
  ['34', '34', '41', '104'],
  ['36', '36', '42', '105'],
  ['38', '38', '43', '106'],
];

export function SizeChartModal({ isBottoms }: { isBottoms?: boolean }) {
  const [open, setOpen] = useState(false);
  const rows = isBottoms ? BOTTOM_ROWS : TOP_ROWS;
  return (
    <>
      <button type="button" className="size-chart-link" onClick={() => setOpen(true)}>Size chart</button>
      {open && (
        <div className="modal-overlay" onClick={() => setOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setOpen(false)} aria-label="Close size chart"><X size={16} /></button>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>Size chart</h3>
            <p className="muted" style={{ fontSize: 12 }}>All measurements in inches, taken flat. For a looser fit, size up.</p>
            <table className="size-table">
              <thead>
                <tr>
                  <th>Size</th>
                  <th>{isBottoms ? 'Waist' : 'Chest'}</th>
                  <th>{isBottoms ? 'Inseam' : 'Length'}</th>
                  <th>{isBottoms ? 'Front rise (cm)' : 'Shoulder (cm)'}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
