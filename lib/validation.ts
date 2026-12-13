import { z } from 'zod';
export const checkoutItemSchema=z.object({variantId:z.string().uuid(),quantity:z.number().int().min(1).max(5)});
export const shippingAddressSchema=z.object({name:z.string().min(2).max(100),email:z.string().email(),phone:z.string().min(10).max(15),address:z.string().min(8).max(300),city:z.string().min(2).max(80),state:z.string().min(2).max(80),postalCode:z.string().regex(/^\d{6}$/)});
export const checkoutSchema=z.object({items:z.array(checkoutItemSchema).min(1).max(12),shippingAddress:shippingAddressSchema,customerNote:z.string().max(500).optional()});
export const adminOrderUpdateSchema=z.object({status:z.enum(['confirmed','processing','packed','shipped','delivered','cancelled']).optional(),trackingNumber:z.string().max(120).optional(),carrier:z.string().max(80).optional(),adminNote:z.string().max(1200).optional(),shippingAddress:shippingAddressSchema.optional()});
