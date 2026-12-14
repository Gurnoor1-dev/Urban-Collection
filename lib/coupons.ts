import type { coupons } from '@/db/schema';

export type CouponLike = Pick<typeof coupons.$inferSelect, 'type' | 'value' | 'maxDiscountInr'>;

export function computeDiscount(coupon: CouponLike, subtotalInr: number): number {
  if (coupon.type === 'percent') {
    const raw = Math.round((subtotalInr * coupon.value) / 100);
    return coupon.maxDiscountInr ? Math.min(raw, coupon.maxDiscountInr) : raw;
  }
  return Math.min(coupon.value, subtotalInr);
}
