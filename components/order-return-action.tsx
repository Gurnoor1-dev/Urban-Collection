'use client';
import { useState } from 'react';
import { ReturnRequestForm } from './return-request-form';

type Item = { id: string; productName: string; size: string; colorName: string };

export function OrderReturnAction({ orderId, items }: { orderId: string; items: Item[] }) {
  const [open, setOpen] = useState(false);
  if (open) {
    return (
      <div className="panel" style={{ marginTop: 16 }}>
        <span className="eyebrow">Return or exchange</span>
        <div style={{ marginTop: 10 }}><ReturnRequestForm orderId={orderId} items={items} onDone={() => setOpen(false)} /></div>
      </div>
    );
  }
  return <button className="button outline small" style={{ marginTop: 16 }} onClick={() => setOpen(true)}>Request return / exchange</button>;
}
