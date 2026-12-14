import { NextResponse, type NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { coupons } from '@/db/schema';
import { couponValidateSchema } from '@/lib/validation';
import { apiError, sameOrigin } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { getCurrentUser } from '@/lib/session';
import { computeDiscount } from '@/lib/coupons';

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  try {
    const current = await getCurrentUser();
    const ip = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown';
    const limit = await rateLimit(`coupon:${current?.profile.userId || ip}`, 20, 600);
    if (!limit.allowed) return NextResponse.json({ error: 'Too many attempts. Please wait a moment.' }, { status: 429 });
    const parsed = couponValidateSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Enter a coupon code.' }, { status: 400 });

    const [coupon] = await db.select().from(coupons).where(eq(coupons.code, parsed.data.code.toUpperCase())).limit(1);
    if (!coupon || !coupon.active) return NextResponse.json({ error: 'That code is not valid.' }, { status: 404 });
    if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) return NextResponse.json({ error: 'That code has expired.' }, { status: 409 });
    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) return NextResponse.json({ error: 'That code has reached its usage limit.' }, { status: 409 });
    if (parsed.data.subtotalInr < coupon.minSubtotalInr) {
      return NextResponse.json({ error: `Add ₹${(coupon.minSubtotalInr - parsed.data.subtotalInr).toLocaleString('en-IN')} more to use this code.` }, { status: 409 });
    }

    const discountInr = computeDiscount(coupon, parsed.data.subtotalInr);
    return NextResponse.json({ code: coupon.code, type: coupon.type, discountInr });
  } catch (e) {
    return apiError(e);
  }
}
