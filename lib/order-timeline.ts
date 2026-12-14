export const TIMELINE_STEPS = [
  { key: 'confirmed', label: 'Order confirmed', detail: 'We’ve received your order' },
  { key: 'processing', label: 'Processing', detail: 'Your items are being prepared' },
  { key: 'packed', label: 'Packed', detail: 'Ready to leave our warehouse' },
  { key: 'shipped', label: 'Shipped', detail: 'On its way to you' },
  { key: 'delivered', label: 'Delivered', detail: 'Enjoy your order' },
] as const;

export function timelineIndex(status: string) {
  if (status === 'pending_payment') return -1;
  if (status === 'cancelled' || status === 'refunded') return -2;
  return TIMELINE_STEPS.findIndex((s) => s.key === status);
}
