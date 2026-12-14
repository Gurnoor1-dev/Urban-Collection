import { z } from 'zod';
export const checkoutItemSchema=z.object({variantId:z.string().uuid(),quantity:z.number().int().min(1).max(5)});
export const shippingAddressSchema=z.object({name:z.string().min(2).max(100),email:z.string().email(),phone:z.string().min(10).max(15),address:z.string().min(8).max(300),city:z.string().min(2).max(80),state:z.string().min(2).max(80),postalCode:z.string().regex(/^\d{6}$/)});
export const checkoutSchema=z.object({
  items:z.array(checkoutItemSchema).min(1).max(12),
  shippingAddress:shippingAddressSchema,
  customerNote:z.string().max(500).optional(),
  couponCode:z.string().trim().min(1).max(40).optional(),
  shippingMethod:z.enum(['standard','express']).default('standard'),
  paymentMethod:z.enum(['razorpay','cod']).default('razorpay'),
});
export const adminOrderUpdateSchema=z.object({status:z.enum(['confirmed','processing','packed','shipped','delivered','cancelled']).optional(),trackingNumber:z.string().max(120).optional(),carrier:z.string().max(80).optional(),adminNote:z.string().max(1200).optional(),shippingAddress:shippingAddressSchema.optional()});

// --- Storefront expansion schemas ---

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(30).default('Home'),
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(10).max(15),
  line1: z.string().trim().min(5).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().regex(/^\d{6}$/),
  country: z.string().trim().min(2).max(60).default('India'),
  isDefault: z.boolean().optional(),
});
export const addressUpdateSchema = addressSchema.partial();

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().min(10).max(15).optional(),
  gender: z.enum(['female', 'male', 'non_binary', 'prefer_not_to_say']).optional(),
});

export const reviewSchema = z.object({
  productId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().min(10).max(2000),
});

export const returnRequestSchema = z.object({
  orderId: z.string().uuid(),
  orderItemId: z.string().uuid(),
  type: z.enum(['return', 'exchange']),
  reason: z.string().trim().min(5).max(500),
  desiredSize: z.string().trim().max(20).optional(),
  refundMethod: z.enum(['original_payment', 'wallet']).default('original_payment'),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().max(20).optional(),
  subject: z.string().trim().min(2).max(140),
  message: z.string().trim().min(10).max(2000),
});

export const couponValidateSchema = z.object({
  code: z.string().trim().min(1).max(40),
  subtotalInr: z.number().int().min(0),
});
