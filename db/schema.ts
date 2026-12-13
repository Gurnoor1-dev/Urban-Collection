import { pgTable, pgEnum, uuid, text, integer, boolean, timestamp, jsonb, index, uniqueIndex } from 'drizzle-orm/pg-core';

export const userRole = pgEnum('user_role', ['customer', 'admin']);
export const orderStatus = pgEnum('order_status', ['pending_payment', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded']);
export const paymentStatus = pgEnum('payment_status', ['pending', 'authorized', 'paid', 'refunding', 'failed', 'refunded']);

export const profiles = pgTable('profiles', {
  userId: text('user_id').primaryKey(), email: text('email').notNull(), name: text('name').notNull().default('Customer'), phone: text('phone'), role: userRole('role').notNull().default('customer'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(), updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const products = pgTable('products', {
  id: uuid('id').defaultRandom().primaryKey(), slug: text('slug').notNull().unique(), sku: text('sku').notNull().unique(), name: text('name').notNull(), category: text('category').notNull(), audience: text('audience').notNull(),
  description: text('description').notNull(), imageUrl: text('image_url').notNull(), fabric: text('fabric'), fit: text('fit'), gsm: text('gsm'), priceInr: integer('price_inr').notNull(), compareAtInr: integer('compare_at_inr'), featured: boolean('featured').notNull().default(false), active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(), updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('products_active_featured_idx').on(t.active, t.featured), index('products_category_idx').on(t.category)]);

export const productVariants = pgTable('product_variants', {
  id: uuid('id').defaultRandom().primaryKey(), productId: uuid('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }), sku: text('sku').notNull().unique(), colorName: text('color_name').notNull(), colorHex: text('color_hex').notNull().default('#777777'), size: text('size').notNull(), stockCount: integer('stock_count').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(), updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('product_variant_unique_idx').on(t.productId, t.colorName, t.size), index('product_variant_stock_idx').on(t.productId, t.stockCount)]);

export const orders = pgTable('orders', {
  id: uuid('id').defaultRandom().primaryKey(), orderNumber: text('order_number').notNull().unique(), userId: text('user_id').notNull().references(() => profiles.userId, { onDelete: 'restrict' }),
  status: orderStatus('status').notNull().default('pending_payment'), paymentStatus: paymentStatus('payment_status').notNull().default('pending'), subtotalInr: integer('subtotal_inr').notNull(), shippingInr: integer('shipping_inr').notNull().default(0), totalInr: integer('total_inr').notNull(), currency: text('currency').notNull().default('INR'),
  razorpayOrderId: text('razorpay_order_id').unique(), razorpayPaymentId: text('razorpay_payment_id').unique(), shippingAddress: jsonb('shipping_address').notNull(), trackingNumber: text('tracking_number'), carrier: text('carrier'), adminNote: text('admin_note'), customerNote: text('customer_note'), expiresAt: timestamp('expires_at', { withTimezone: true }), paidAt: timestamp('paid_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(), updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('orders_user_created_idx').on(t.userId, t.createdAt), index('orders_status_created_idx').on(t.status, t.createdAt)]);

export const orderItems = pgTable('order_items', {
  id: uuid('id').defaultRandom().primaryKey(), orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }), productId: uuid('product_id').notNull().references(() => products.id), variantId: uuid('variant_id').notNull().references(() => productVariants.id),
  productName: text('product_name').notNull(), imageUrl: text('image_url').notNull(), sku: text('sku').notNull(), colorName: text('color_name').notNull(), size: text('size').notNull(), quantity: integer('quantity').notNull(), unitPriceInr: integer('unit_price_inr').notNull(), lineTotalInr: integer('line_total_inr').notNull(),
}, (t) => [index('order_items_order_idx').on(t.orderId)]);

export const orderEvents = pgTable('order_events', {
  id: uuid('id').defaultRandom().primaryKey(), orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }), actorUserId: text('actor_user_id'), fromStatus: text('from_status'), toStatus: text('to_status').notNull(), note: text('note'), createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('order_events_order_idx').on(t.orderId, t.createdAt)]);

export const adminAuditLogs = pgTable('admin_audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(), actorUserId: text('actor_user_id').notNull(), action: text('action').notNull(), entityType: text('entity_type').notNull(), entityId: text('entity_id'), metadata: jsonb('metadata').notNull().default({}), createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('admin_audit_created_idx').on(t.createdAt)]);

export const appointments = pgTable('appointments', {
  id: uuid('id').defaultRandom().primaryKey(), userId: text('user_id').references(() => profiles.userId, { onDelete: 'set null' }), name: text('name').notNull(), email: text('email').notNull(), phone: text('phone').notNull(), store: text('store').notNull(), requestedAt: timestamp('requested_at', { withTimezone: true }).notNull(), status: text('status').notNull().default('requested'), note: text('note'), createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const rateLimits = pgTable('rate_limits', { key: text('key').primaryKey(), windowStart: timestamp('window_start', { withTimezone: true }).notNull(), hits: integer('hits').notNull().default(0) });
