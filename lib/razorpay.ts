import { createHmac, timingSafeEqual } from 'node:crypto';

const keyId = () => process.env.RAZORPAY_KEY_ID || '';
const keySecret = () => process.env.RAZORPAY_KEY_SECRET || '';
export function razorpayReady() { return keyId().startsWith('rzp_test_') && keySecret().length > 10; }
export function razorpayKeyId() { return keyId(); }
export async function createRazorpayOrder(amountPaise: number, receipt: string) {
  if (!razorpayReady()) throw new Error('RAZORPAY_TEST_KEYS_MISSING');
  const response = await fetch('https://api.razorpay.com/v1/orders', { method: 'POST', headers: { Authorization: `Basic ${Buffer.from(`${keyId()}:${keySecret()}`).toString('base64')}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt }), cache: 'no-store' });
  if (!response.ok) throw new Error('RAZORPAY_ORDER_CREATION_FAILED');
  return response.json() as Promise<{ id: string; amount: number; currency: string; status: string }>;
}
export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string) {
  const expected = createHmac('sha256', keySecret()).update(`${orderId}|${paymentId}`).digest();
  let actual: Buffer;
  try { actual = Buffer.from(signature, 'hex'); } catch { return false; }
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export async function fetchRazorpayPayment(paymentId: string) {
  const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { Authorization: `Basic ${Buffer.from(`${keyId()}:${keySecret()}`).toString('base64')}` }, cache: 'no-store' });
  if (!response.ok) throw new Error('RAZORPAY_PAYMENT_LOOKUP_FAILED');
  return response.json() as Promise<{ id: string; order_id: string; amount: number; currency: string; status: string }>;
}
export function verifyWebhookSignature(body: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
  if (!secret) return false;
  const expected = createHmac('sha256', secret).update(body).digest();
  const actual = Buffer.from(signature || '', 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export async function createRazorpayRefund(paymentId:string,amountPaise:number){if(!razorpayReady())throw new Error('RAZORPAY_TEST_KEYS_MISSING');const response=await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/refund`,{method:'POST',headers:{Authorization:`Basic ${Buffer.from(`${keyId()}:${keySecret()}`).toString('base64')}`,'Content-Type':'application/json'},body:JSON.stringify({amount:amountPaise,speed:'normal'}),cache:'no-store'});if(!response.ok)throw new Error('RAZORPAY_REFUND_FAILED');return response.json() as Promise<{id:string;status:string;amount:number}>;}
