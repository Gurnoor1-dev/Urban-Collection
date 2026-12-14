import { pgTable, pgEnum, uuid, text, integer, boolean, timestamp, jsonb, index, uniqueIndex } from 'drizzle-orm/pg-core';

export const userRole = pgEnum('user_role', ['customer', 'admin']);
export const orderStatus = pgEnum('order_status', ['pending_payment', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded']);
export const paymentStatus = pgEnum('payment_status', ['pending', 'authorized', 'paid', 'refunding', 'failed', 'refunded']);
export const orderPaymentMethod = pgEnum('order_payment_method', ['razorpay', 'cod']);
export const shippingMethod = pgEnum('shipping_method', ['standard', 'express']);
export const genderOption = pgEnum('gender_option', ['female', 'male', 'non_binary', 'prefer_not_to_say']);
export const returnType = pgEnum('return_type', ['return', 'exchange']);
export const returnStatus = pgEnum('return_status', ['requested', 'approved', 'rejected', 'pickup_scheduled', 'refunded', 'completed', 'cancelled']);
export const refundMethod = pgEnum('refund_method', ['original_payment', 'wallet']);
export const walletTxnType = pgEnum('wallet_txn_type', ['credit', 'debit']);
export const couponType = pgEnum('coupon_type', ['percent', 'flat']);

export const profiles = pgTable('profiles', {
  userId: text('user_id').primaryKey(), email: text('email').notNull(), name: text('name').notNull().default('Customer'), phone: text('phone'), gender: genderOption('gender'), role: userRole('role').notNull().default('customer'),
  walletBalanceInr: integer('wallet_balance_inr').notNull().default(0),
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
  status: orderStatus('status').notNull().default('pending_payment'), paymentStatus: paymentStatus('payment_status').notNull().default('pending'),
  paymentMethod: orderPaymentMethod('payment_method').notNull().default('razorpay'), codCollected: boolean('cod_collected').notNull().default(false),
  shippingMethod: shippingMethod('shipping_method').notNull().default('standard'),
  couponCode: text('coupon_code'), discountInr: integer('discount_inr').notNull().default(0),
  subtotalInr: integer('subtotal_inr').notNull(), shippingInr: integer('shipping_inr').notNull().default(0), totalInr: integer('total_inr').notNull(), currency: text('currency').notNull().default('INR'),
  razorpayOrderId: text('razorpay_order_id').unique(), razorpayPaymentId: text('razorpay_payment_id').unique(), shippingAddress: jsonb('shipping_address').notNull(), trackingNumber: text('tracking_number'), carrier: text('carrier'), adminNote: text('admin_note'), customerNote: text('customer_note'),
  expiresAt: timestamp('expires_at', { withTimezone: true }), paidAt: timestamp('paid_at', { withTimezone: true }), shippedAt: timestamp('shipped_at', { withTimezone: true }), deliveredAt: timestamp('delivered_at', { withTimezone: true }),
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

// --- Added for the storefront expansion (wishlist, addresses, reviews, returns, wallet, coupons, contact) ---

export const addresses = pgTable('addresses', {
  id: uuid('id').defaultRandom().primaryKey(), userId: text('user_id').notNull().references(() => profiles.userId, { onDelete: 'cascade' }),
  label: text('label').notNull().default('Home'), fullName: text('full_name').notNull(), phone: text('phone').notNull(),
  line1: text('line1').notNull(), line2: text('line2'), city: text('city').notNull(), state: text('state').notNull(), postalCode: text('postal_code').notNull(), country: text('country').notNull().default('India'),
  isDefault: boolean('is_default').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(), updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('addresses_user_idx').on(t.userId)]);

export const wishlistItems = pgTable('wishlist_items', {
  id: uuid('id').defaultRandom().primaryKey(), userId: text('user_id').notNull().references(() => profiles.userId, { onDelete: 'cascade' }), productId: uuid('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('wishlist_user_product_idx').on(t.userId, t.productId), index('wishlist_user_idx').on(t.userId)]);

export const reviews = pgTable('reviews', {
  id: uuid('id').defaultRandom().primaryKey(), productId: uuid('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }), userId: text('user_id').notNull().references(() => profiles.userId, { onDelete: 'cascade' }),
  orderItemId: uuid('order_item_id').references(() => orderItems.id, { onDelete: 'set null' }),
  rating: integer('rating').notNull(), title: text('title'), body: text('body').notNull(), authorName: text('author_name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('review_user_product_idx').on(t.userId, t.productId), index('review_product_idx').on(t.productId, t.createdAt)]);

export const returnRequests = pgTable('return_requests', {
  id: uuid('id').defaultRandom().primaryKey(), orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }), orderItemId: uuid('order_item_id').notNull().references(() => orderItems.id, { onDelete: 'cascade' }), userId: text('user_id').notNull().references(() => profiles.userId, { onDelete: 'cascade' }),
  type: returnType('type').notNull(), reason: text('reason').notNull(), desiredSize: text('desired_size'), refundMethod: refundMethod('refund_method').notNull().default('original_payment'),
  status: returnStatus('status').notNull().default('requested'), adminNote: text('admin_note'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(), updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('returns_user_idx').on(t.userId, t.createdAt), index('returns_order_idx').on(t.orderId)]);

export const walletTransactions = pgTable('wallet_transactions', {
  id: uuid('id').defaultRandom().primaryKey(), userId: text('user_id').notNull().references(() => profiles.userId, { onDelete: 'cascade' }),
  type: walletTxnType('type').notNull(), amountInr: integer('amount_inr').notNull(), reason: text('reason').notNull(), referenceType: text('reference_type'), referenceId: text('reference_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('wallet_txn_user_idx').on(t.userId, t.createdAt)]);

export const coupons = pgTable('coupons', {
  id: uuid('id').defaultRandom().primaryKey(), code: text('code').notNull().unique(), type: couponType('type').notNull(), value: integer('value').notNull(),
  minSubtotalInr: integer('min_subtotal_inr').notNull().default(0), maxDiscountInr: integer('max_discount_inr'), active: boolean('active').notNull().default(true),
  expiresAt: timestamp('expires_at', { withTimezone: true }), usageLimit: integer('usage_limit'), usedCount: integer('used_count').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const contactMessages = pgTable('contact_messages', {
  id: uuid('id').defaultRandom().primaryKey(), name: text('name').notNull(), email: text('email').notNull(), phone: text('phone'), subject: text('subject').notNull(), message: text('message').notNull(), status: text('status').notNull().default('open'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('contact_created_idx').on(t.createdAt)]);
