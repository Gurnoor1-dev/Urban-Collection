import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').notNull().default(''),
  phone: text('phone').notNull().default(''),
  defaultAddress: text('default_address').notNull().default(''),
  defaultCity: text('default_city').notNull().default('Karnal'),
  defaultPincode: text('default_pincode').notNull().default('132001'),
  preferredStore: text('preferred_store').notNull().default('Karnal Sector 12 Flagship'),
  role: text('role').notNull().default('customer'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  sku: text('sku').notNull().unique(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  audience: text('audience').notNull(),
  priceInr: integer('price_inr').notNull(),
  compareAtInr: integer('compare_at_inr'),
  gsm: text('gsm').notNull(),
  fit: text('fit').notNull(),
  fabric: text('fabric').notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
  baseFilter: text('base_filter').notNull().default('none'),
  variantsJson: text('variants_json').notNull(),
  sizesJson: text('sizes_json').notNull(),
  stockCount: integer('stock_count').notNull().default(24),
  featured: boolean('featured').notNull().default(false),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone').notNull(),
  fulfillmentType: text('fulfillment_type').notNull().default('delivery'),
  pickupStore: text('pickup_store').notNull().default(''),
  shippingAddress: text('shipping_address').notNull().default(''),
  shippingCity: text('shipping_city').notNull().default(''),
  shippingState: text('shipping_state').notNull().default('Haryana'),
  shippingPincode: text('shipping_pincode').notNull().default(''),
  shippingMethod: text('shipping_method').notNull().default('standard'),
  packagingOption: text('packaging_option').notNull().default('archival-kraft'),
  giftNote: text('gift_note').notNull().default(''),
  paymentMethod: text('payment_method').notNull().default('upi'),
  paymentRef: text('payment_ref').notNull(),
  subtotalInr: integer('subtotal_inr').notNull(),
  shippingInr: integer('shipping_inr').notNull(),
  packagingInr: integer('packaging_inr').notNull(),
  totalInr: integer('total_inr').notNull(),
  status: text('status').notNull().default('Confirmed'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id, { onDelete: 'cascade' })
    .notNull(),
  productId: integer('product_id').references(() => products.id, {
    onDelete: 'set null',
  }),
  productSlug: text('product_slug').notNull(),
  productName: text('product_name').notNull(),
  variantName: text('variant_name').notNull(),
  variantHex: text('variant_hex').notNull(),
  size: text('size').notNull(),
  unitPriceInr: integer('unit_price_inr').notNull(),
  quantity: integer('quantity').notNull(),
  imageUrl: text('image_url').notNull(),
});

export const storeAppointments = pgTable('store_appointments', {
  id: serial('id').primaryKey(),
  storeName: text('store_name').notNull(),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  preferredDate: text('preferred_date').notNull(),
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));
