'use client';
import { Printer } from 'lucide-react';

export function PrintButton() {
  return <button className="button outline small" onClick={() => window.print()}><Printer size={13} /> Print / Save as PDF</button>;
}
