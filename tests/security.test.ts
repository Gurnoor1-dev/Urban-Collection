import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { checkoutItemSchema, adminOrderUpdateSchema, shippingAddressSchema } from '../lib/validation';
import { createOrderNumber, isSameOrigin } from '../lib/security';
import { verifyRazorpaySignature, verifyWebhookSignature } from '../lib/razorpay';

test('checkout rejects zero, negative, fractional and excessive quantities',()=>{
  const id='2f1b7b11-4f89-4f4b-9d6c-6dbf1c2e8d21';
  for(const quantity of [0,-1,1.5,6,Number.NaN]) assert.equal(checkoutItemSchema.safeParse({variantId:id,quantity}).success,false);
  assert.equal(checkoutItemSchema.safeParse({variantId:id,quantity:1}).success,true);
});

test('admin order update schema strips protected payment and ownership fields',()=>{
  const parsed=adminOrderUpdateSchema.parse({status:'processing',paymentStatus:'paid',userId:'attacker',totalInr:1});
  assert.deepEqual(parsed,{status:'processing'});
});

test('shipping address requires a valid Indian PIN code',()=>{
  const base={name:'A User',email:'a@example.com',phone:'9876543210',address:'12 Main Market Road',city:'Pehowa',state:'Haryana',postalCode:'136128'};
  assert.equal(shippingAddressSchema.safeParse(base).success,true);
  assert.equal(shippingAddressSchema.safeParse({...base,postalCode:'123'}).success,false);
});

test('order numbers use a timestamp plus cryptographically random suffix',()=>{
  const a=createOrderNumber(1000),b=createOrderNumber(1000);
  assert.match(a,/^UC-[0-9A-Z]+-[0-9A-F]{8}$/);assert.notEqual(a,b);
});

test('same-origin checks reject hostile origins and allow same host',()=>{
  assert.equal(isSameOrigin('https://shop.example.com','shop.example.com'),true);
  assert.equal(isSameOrigin('https://evil.example','shop.example.com'),false);
  assert.equal(isSameOrigin('not a url','shop.example.com'),false);
});

test('Razorpay payment signatures are checked with constant-time comparison',()=>{
  process.env.RAZORPAY_KEY_SECRET='test_secret_for_unit_tests';
  const order='order_test_123',payment='pay_test_456';
  const sig=createHmac('sha256',process.env.RAZORPAY_KEY_SECRET).update(`${order}|${payment}`).digest('hex');
  assert.equal(verifyRazorpaySignature(order,payment,sig),true);
  assert.equal(verifyRazorpaySignature(order,payment,'00'.repeat(32)),false);
});

test('Razorpay webhook signatures reject unsigned requests',()=>{
  process.env.RAZORPAY_WEBHOOK_SECRET='webhook_test_secret';
  const body='{"event":"payment.captured"}';
  const sig=createHmac('sha256',process.env.RAZORPAY_WEBHOOK_SECRET).update(body).digest('hex');
  assert.equal(verifyWebhookSignature(body,sig),true);
  assert.equal(verifyWebhookSignature(body,'00'.repeat(32)),false);
});
