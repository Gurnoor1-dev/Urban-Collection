import { randomUUID } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { checkoutSchema } from '@/lib/validation';
import { createOrderNumber } from '@/lib/security';
import { pool } from '@/db';
import { getCurrentUser } from '@/lib/session';
import { rateLimit } from '@/lib/rate-limit';
import { createRazorpayOrder, razorpayKeyId, razorpayReady } from '@/lib/razorpay';
import { sameOrigin } from '@/lib/http';
import { computeDiscount } from '@/lib/coupons';

const EXPRESS_SURCHARGE_INR = 249;
const STANDARD_FREE_THRESHOLD_INR = 2499;
const STANDARD_SHIPPING_INR = 99;
const COD_MAX_TOTAL_INR = 15000;

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const current = await getCurrentUser();
  if (!current) return NextResponse.json({ error: 'Sign in before checkout.' }, { status: 401 });
  if (!current.session.user.emailVerified) return NextResponse.json({ error: 'Verify your email before checkout.' }, { status: 403 });
  const limit = await rateLimit(`checkout:${current.profile.userId}`, 5, 900);
  if (!limit.allowed) return NextResponse.json({ error: 'Too many checkout attempts. Please wait a few minutes.' }, { status: 429 });

  const parsed = checkoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Please check your delivery details and cart.' }, { status: 400 });
  const { items, shippingAddress, customerNote, couponCode, shippingMethod, paymentMethod } = parsed.data;

  if (paymentMethod === 'razorpay' && !razorpayReady()) {
    return NextResponse.json({ error: 'Razorpay Test Mode is not configured yet. Add the rzp_test_ key ID and test secret to the server environment.' }, { status: 503 });
  }

  const client = await pool.connect();
  const orderId = randomUUID();
  const orderNumber = createOrderNumber();
  try {
    await client.query('BEGIN');

    let subtotal = 0;
    const locked: Array<{ id: string; product_id: string; sku: string; color_name: string; size: string; stock_count: number; name: string; image_url: string; price_inr: number; quantity: number }> = [];
    for (const item of items) {
      const { rows } = await client.query(
        'SELECT v.id,v.product_id,v.sku,v.color_name,v.size,v.stock_count,p.name,p.image_url,p.price_inr FROM product_variants v JOIN products p ON p.id=v.product_id WHERE v.id=$1 AND p.active=true FOR UPDATE OF v',
        [item.variantId]
      );
      const v = rows[0];
      if (!v || v.stock_count < item.quantity) throw new Error('One of the selected sizes is no longer available.');
      locked.push({ ...v, quantity: item.quantity });
      subtotal += v.price_inr * item.quantity;
    }

    let discountInr = 0;
    let appliedCouponCode: string | null = null;
    if (couponCode) {
      const { rows: couponRows } = await client.query('SELECT * FROM coupons WHERE code=$1 FOR UPDATE', [couponCode.toUpperCase()]);
      const coupon = couponRows[0];
      if (
        coupon &&
        coupon.active &&
        (!coupon.expires_at || new Date(coupon.expires_at).getTime() >= Date.now()) &&
        (coupon.usage_limit === null || coupon.used_count < coupon.usage_limit) &&
        subtotal >= coupon.min_subtotal_inr
      ) {
        discountInr = computeDiscount(
          { type: coupon.type, value: coupon.value, maxDiscountInr: coupon.max_discount_inr },
          subtotal
        );
        appliedCouponCode = coupon.code;
        await client.query('UPDATE coupons SET used_count=used_count+1 WHERE id=$1', [coupon.id]);
      } else {
        throw new Error('Your coupon code is no longer valid. Please remove it and try again.');
      }
    }

    const shippingInr = shippingMethod === 'express' ? (subtotal >= STANDARD_FREE_THRESHOLD_INR ? EXPRESS_SURCHARGE_INR : STANDARD_SHIPPING_INR + EXPRESS_SURCHARGE_INR) : subtotal >= STANDARD_FREE_THRESHOLD_INR ? 0 : STANDARD_SHIPPING_INR;
    const total = Math.max(0, subtotal - discountInr) + shippingInr;

    if (paymentMethod === 'cod' && total > COD_MAX_TOTAL_INR) {
      throw new Error(`Cash on Delivery is available for orders up to ₹${COD_MAX_TOTAL_INR.toLocaleString('en-IN')}. Please choose online payment.`);
    }

    let razorpayOrderId: string | null = null;
    let razorpayAmount = total * 100;
    if (paymentMethod === 'razorpay') {
      const provider = await createRazorpayOrder(total * 100, orderNumber);
      razorpayOrderId = provider.id;
      razorpayAmount = provider.amount;
    }

    await client.query(
      `INSERT INTO orders(id,order_number,user_id,status,payment_status,payment_method,shipping_method,coupon_code,discount_inr,subtotal_inr,shipping_inr,total_inr,razorpay_order_id,shipping_address,customer_note,expires_at)
       VALUES($1,$2,$3,$4,'pending',$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [
        orderId,
        orderNumber,
        current.profile.userId,
        paymentMethod === 'cod' ? 'confirmed' : 'pending_payment',
        paymentMethod,
        shippingMethod,
        appliedCouponCode,
        discountInr,
        subtotal,
        shippingInr,
        total,
        razorpayOrderId,
        JSON.stringify(shippingAddress),
        customerNote || null,
        paymentMethod === 'cod' ? null : new Date(Date.now() + 15 * 60_000),
      ]
    );

    for (const v of locked) {
      await client.query('UPDATE product_variants SET stock_count=stock_count-$1,updated_at=now() WHERE id=$2', [v.quantity, v.id]);
      await client.query(
        'INSERT INTO order_items(order_id,product_id,variant_id,product_name,image_url,sku,color_name,size,quantity,unit_price_inr,line_total_inr) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)',
        [orderId, v.product_id, v.id, v.name, v.image_url, v.sku, v.color_name, v.size, v.quantity, v.price_inr, v.price_inr * v.quantity]
      );
    }

    await client.query(
      `INSERT INTO order_events(order_id,actor_user_id,to_status,note) VALUES($1,$2,$3,$4)`,
      [
        orderId,
        current.profile.userId,
        paymentMethod === 'cod' ? 'confirmed' : 'pending_payment',
        paymentMethod === 'cod' ? 'Order confirmed for Cash on Delivery; inventory reserved.' : 'Order created; inventory reserved for 15 minutes.',
      ]
    );

    await client.query('COMMIT');

    if (paymentMethod === 'cod') {
      return NextResponse.json({ orderId, orderNumber, paymentMethod: 'cod' as const });
    }
    return NextResponse.json({ orderId, orderNumber, paymentMethod: 'razorpay' as const, razorpayOrderId, amount: razorpayAmount, keyId: razorpayKeyId() });
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    const message = e instanceof Error ? e.message : 'Checkout failed';
    return NextResponse.json(
      { error: message.includes('RAZORPAY') ? 'Razorpay could not create the test payment. No payment was taken.' : message },
      { status: message.includes('available') || message.includes('valid') || message.includes('up to') ? 409 : 503 }
    );
  } finally {
    client.release();
  }
}
