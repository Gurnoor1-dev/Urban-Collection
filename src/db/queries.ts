import { desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  orderItems,
  orders,
  products,
  storeAppointments,
  users,
} from './schema.ts';
import { SEED_PRODUCTS } from './seedData.ts';
import type {
  AdminOverview,
  OrderRecord,
  Product,
  ProductVariant,
  UserProfile,
} from '../types/store.ts';

const ADMIN_EMAILS = new Set(['gurnoor123654@gmail.com']);

function serializeProduct(row: typeof products.$inferSelect): Product {
  let variants: ProductVariant[] = [];
  let sizes: string[] = ['S', 'M', 'L', 'XL'];
  try {
    variants = JSON.parse(row.variantsJson) as ProductVariant[];
  } catch {
    variants = [];
  }
  try {
    sizes = JSON.parse(row.sizesJson) as string[];
  } catch {
    sizes = ['S', 'M', 'L', 'XL'];
  }
  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    category: row.category as Product['category'],
    audience: row.audience as Product['audience'],
    priceInr: row.priceInr,
    compareAtInr: row.compareAtInr,
    gsm: row.gsm,
    fit: row.fit,
    fabric: row.fabric,
    description: row.description,
    imageUrl: row.imageUrl,
    baseFilter: row.baseFilter,
    variants,
    sizes,
    stockCount: row.stockCount,
    featured: row.featured,
    active: row.active,
  };
}

let catalogSeedPromise: Promise<void> | null = null;

export async function ensureCatalogSeeded(): Promise<void> {
  if (catalogSeedPromise) {
    return catalogSeedPromise;
  }
  catalogSeedPromise = (async () => {
    try {
      const existing = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(products);
      if ((existing[0]?.count ?? 0) > 0) {
        return;
      }
      await db
        .insert(products)
        .values(
          SEED_PRODUCTS.map((p) => ({
            slug: p.slug,
            sku: p.sku,
            name: p.name,
            category: p.category,
            audience: p.audience,
            priceInr: p.priceInr,
            compareAtInr: p.compareAtInr,
            gsm: p.gsm,
            fit: p.fit,
            fabric: p.fabric,
            description: p.description,
            imageUrl: p.imageUrl,
            baseFilter: p.baseFilter,
            variantsJson: JSON.stringify(p.variants),
            sizesJson: JSON.stringify(p.sizes),
            stockCount: p.stockCount,
            featured: p.featured,
            active: true,
          })),
        )
        .onConflictDoNothing({ target: products.slug });
    } catch (error) {
      catalogSeedPromise = null;
      console.error('Catalog seed failed:', error);
      throw new Error('Unable to initialize store catalog.', { cause: error });
    }
  })();
  return catalogSeedPromise;
}

export async function listProducts(includeInactive = false): Promise<Product[]> {
  try {
    await ensureCatalogSeeded();
    const rows = includeInactive
      ? await db.select().from(products).orderBy(products.id)
      : await db
          .select()
          .from(products)
          .where(eq(products.active, true))
          .orderBy(products.id);
    return rows.map(serializeProduct);
  } catch (error) {
    console.error('listProducts failed:', error);
    throw new Error('Failed to load products from database.', { cause: error });
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    await ensureCatalogSeeded();
    const rows = await db
      .select()
      .from(products)
      .where(eq(products.slug, slug))
      .limit(1);
    return rows[0] ? serializeProduct(rows[0]) : null;
  } catch (error) {
    console.error('getProductBySlug failed:', error);
    throw new Error('Failed to load product details.', { cause: error });
  }
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  name = '',
): Promise<UserProfile> {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const defaultRole = ADMIN_EMAILS.has(normalizedEmail) ? 'admin' : 'customer';

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (existing[0]) {
      const shouldPromote =
        ADMIN_EMAILS.has(normalizedEmail) && existing[0].role !== 'admin';
      if (shouldPromote || (email && existing[0].email !== email)) {
        const updated = await db
          .update(users)
          .set({
            email: email || existing[0].email,
            role: shouldPromote ? 'admin' : existing[0].role,
          })
          .where(eq(users.id, existing[0].id))
          .returning();
        const u = updated[0];
        return {
          ...u,
          createdAt: u.createdAt.toISOString(),
        };
      }
      return {
        ...existing[0],
        createdAt: existing[0].createdAt.toISOString(),
      };
    }

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        name: name || email.split('@')[0] || 'Urban Member',
        role: defaultRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email },
      })
      .returning();

    const row = inserted[0];
    return {
      ...row,
      createdAt: row.createdAt.toISOString(),
    };
  } catch (error) {
    console.error('getOrCreateUser failed:', error);
    throw new Error('Failed to sync user account.', { cause: error });
  }
}

export async function updateUserProfile(
  userId: number,
  patch: {
    name: string;
    phone: string;
    defaultAddress: string;
    defaultCity: string;
    defaultPincode: string;
    preferredStore: string;
  },
): Promise<UserProfile> {
  try {
    const updated = await db
      .update(users)
      .set({
        name: patch.name.slice(0, 100),
        phone: patch.phone.slice(0, 24),
        defaultAddress: patch.defaultAddress.slice(0, 280),
        defaultCity: patch.defaultCity.slice(0, 80),
        defaultPincode: patch.defaultPincode.slice(0, 12),
        preferredStore: patch.preferredStore.slice(0, 120),
      })
      .where(eq(users.id, userId))
      .returning();
    const row = updated[0];
    return {
      ...row,
      createdAt: row.createdAt.toISOString(),
    };
  } catch (error) {
    console.error('updateUserProfile failed:', error);
    throw new Error('Failed to update profile.', { cause: error });
  }
}

export interface CreateOrderPayload {
  userId: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  fulfillmentType: 'delivery' | 'pickup';
  pickupStore: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  shippingMethod: 'standard' | 'haryana-express' | 'pickup';
  packagingOption: 'archival-kraft' | 'canvas-tote';
  giftNote: string;
  paymentMethod: 'upi' | 'card' | 'cod';
  items: Array<{
    productId: number;
    variantName: string;
    variantHex: string;
    size: string;
    quantity: number;
  }>;
}

export async function createOrder(
  payload: CreateOrderPayload,
): Promise<OrderRecord> {
  try {
    await ensureCatalogSeeded();
    const productIds = Array.from(
      new Set(payload.items.map((item) => item.productId)),
    );
    const dbProducts = await db
      .select()
      .from(products)
      .where(inArray(products.id, productIds));

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));
    if (dbProducts.length === 0) {
      throw new Error('No valid products found in order.');
    }

    let subtotalInr = 0;
    const validatedItems = payload.items.map((item) => {
      const prod = productMap.get(item.productId);
      if (!prod) {
        throw new Error(`Product #${item.productId} is no longer available.`);
      }
      const qty = Math.max(1, Math.min(10, Math.floor(item.quantity)));
      subtotalInr += prod.priceInr * qty;
      return {
        productId: prod.id,
        productSlug: prod.slug,
        productName: prod.name,
        variantName: item.variantName.slice(0, 60),
        variantHex: item.variantHex.slice(0, 20),
        size: item.size.slice(0, 12),
        unitPriceInr: prod.priceInr,
        quantity: qty,
        imageUrl: prod.imageUrl,
      };
    });

    const shippingInr =
      payload.fulfillmentType === 'pickup'
        ? 0
        : payload.shippingMethod === 'haryana-express'
          ? 149
          : subtotalInr >= 2499
            ? 0
            : 120;

    const packagingInr =
      payload.packagingOption === 'canvas-tote' ? 149 : 0;

    const totalInr = subtotalInr + shippingInr + packagingInr;
    const randomCode = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `UC-${new Date().getFullYear().toString().slice(-2)}${randomCode}`;
    const paymentRef =
      payload.paymentMethod === 'cod'
        ? `COD-${randomCode}`
        : `SIM-${payload.paymentMethod.toUpperCase()}-${randomCode}`;

    const [createdOrder] = await db
      .insert(orders)
      .values({
        orderNumber,
        userId: payload.userId,
        customerName: payload.customerName.slice(0, 120),
        customerEmail: payload.customerEmail.slice(0, 140),
        customerPhone: payload.customerPhone.slice(0, 24),
        fulfillmentType: payload.fulfillmentType,
        pickupStore: payload.pickupStore.slice(0, 120),
        shippingAddress: payload.shippingAddress.slice(0, 280),
        shippingCity: payload.shippingCity.slice(0, 80),
        shippingState: payload.shippingState.slice(0, 80),
        shippingPincode: payload.shippingPincode.slice(0, 12),
        shippingMethod: payload.shippingMethod,
        packagingOption: payload.packagingOption,
        giftNote: payload.giftNote.slice(0, 240),
        paymentMethod: payload.paymentMethod,
        paymentRef,
        subtotalInr,
        shippingInr,
        packagingInr,
        totalInr,
        status: 'Confirmed',
      })
      .returning();

    const createdItems = await db
      .insert(orderItems)
      .values(
        validatedItems.map((item) => ({
          orderId: createdOrder.id,
          ...item,
        })),
      )
      .returning();

    for (const item of validatedItems) {
      await db
        .update(products)
        .set({
          stockCount: sql`GREATEST(0, ${products.stockCount} - ${item.quantity})`,
        })
        .where(eq(products.id, item.productId));
    }

    return {
      ...createdOrder,
      createdAt: createdOrder.createdAt.toISOString(),
      items: createdItems,
    };
  } catch (error) {
    console.error('createOrder failed:', error);
    throw new Error(
      error instanceof Error && error.message.includes('no longer available')
        ? error.message
        : 'Unable to record order at this time.',
      { cause: error },
    );
  }
}

async function attachItemsToOrders(
  orderRows: Array<typeof orders.$inferSelect>,
): Promise<OrderRecord[]> {
  if (orderRows.length === 0) return [];
  const ids = orderRows.map((o) => o.id);
  const allItems = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, ids));

  const itemsByOrder = new Map<number, typeof allItems>();
  for (const item of allItems) {
    const arr = itemsByOrder.get(item.orderId) ?? [];
    arr.push(item);
    itemsByOrder.set(item.orderId, arr);
  }

  return orderRows.map((o) => ({
    ...o,
    createdAt: o.createdAt.toISOString(),
    items: itemsByOrder.get(o.id) ?? [],
  }));
}

export async function getOrdersForUser(userId: number): Promise<OrderRecord[]> {
  try {
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));
    return attachItemsToOrders(rows);
  } catch (error) {
    console.error('getOrdersForUser failed:', error);
    throw new Error('Failed to load your order history.', { cause: error });
  }
}

export async function trackOrderPublic(orderNumber: string) {
  try {
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber.trim().toUpperCase()))
      .limit(1);
    if (!rows[0]) return null;
    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, rows[0].id));
    const o = rows[0];
    return {
      orderNumber: o.orderNumber,
      status: o.status,
      fulfillmentType: o.fulfillmentType,
      pickupStore: o.pickupStore,
      shippingCity: o.shippingCity,
      shippingState: o.shippingState,
      paymentMethod: o.paymentMethod,
      totalInr: o.totalInr,
      createdAt: o.createdAt.toISOString(),
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
      items: items.map((i) => ({
        productName: i.productName,
        variantName: i.variantName,
        size: i.size,
        quantity: i.quantity,
      })),
    };
  } catch (error) {
    console.error('trackOrderPublic failed:', error);
    throw new Error('Failed to look up order.', { cause: error });
  }
}

export async function listAllOrdersAdmin(): Promise<OrderRecord[]> {
  try {
    const rows = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt));
    return attachItemsToOrders(rows);
  } catch (error) {
    console.error('listAllOrdersAdmin failed:', error);
    throw new Error('Failed to fetch store orders.', { cause: error });
  }
}

export async function updateOrderStatusAdmin(
  orderId: number,
  status: string,
): Promise<OrderRecord | null> {
  const allowed = [
    'Confirmed',
    'Packing',
    'Dispatched',
    'Ready for Pickup',
    'Delivered',
    'Cancelled',
  ];
  if (!allowed.includes(status)) {
    throw new Error('Invalid order status.');
  }
  try {
    const updated = await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, orderId))
      .returning();
    if (!updated[0]) return null;
    const attached = await attachItemsToOrders(updated);
    return attached[0] ?? null;
  } catch (error) {
    console.error('updateOrderStatusAdmin failed:', error);
    throw new Error('Failed to update order status.', { cause: error });
  }
}

export async function getAdminOverview(): Promise<AdminOverview> {
  try {
    await ensureCatalogSeeded();
    const [allOrders, allProducts, allUsers] = await Promise.all([
      db.select().from(orders),
      db.select().from(products),
      db.select({ id: users.id }).from(users),
    ]);

    const activeOrders = allOrders.filter((o) => o.status !== 'Cancelled');
    const totalRevenueInr = activeOrders.reduce(
      (sum, o) => sum + o.totalInr,
      0,
    );
    const pendingOrders = allOrders.filter(
      (o) => o.status === 'Confirmed' || o.status === 'Packing',
    ).length;

    const categoryCounts: Record<string, number> = {};
    for (const p of allProducts) {
      categoryCounts[p.category] = (categoryCounts[p.category] ?? 0) + 1;
    }

    return {
      totalRevenueInr,
      totalOrders: allOrders.length,
      totalProducts: allProducts.length,
      totalCustomers: allUsers.length,
      pendingOrders,
      categoryCounts,
    };
  } catch (error) {
    console.error('getAdminOverview failed:', error);
    throw new Error('Failed to compute dashboard metrics.', { cause: error });
  }
}

export async function updateProductAdmin(
  productId: number,
  patch: {
    priceInr?: number;
    stockCount?: number;
    featured?: boolean;
    active?: boolean;
    name?: string;
  },
): Promise<Product | null> {
  try {
    const updates: Partial<typeof products.$inferInsert> = {};
    if (typeof patch.priceInr === 'number' && patch.priceInr >= 199) {
      updates.priceInr = Math.round(patch.priceInr);
    }
    if (typeof patch.stockCount === 'number' && patch.stockCount >= 0) {
      updates.stockCount = Math.round(patch.stockCount);
    }
    if (typeof patch.featured === 'boolean') {
      updates.featured = patch.featured;
    }
    if (typeof patch.active === 'boolean') {
      updates.active = patch.active;
    }
    if (typeof patch.name === 'string' && patch.name.trim().length > 1) {
      updates.name = patch.name.trim().slice(0, 120);
    }

    const updated = await db
      .update(products)
      .set(updates)
      .where(eq(products.id, productId))
      .returning();
    return updated[0] ? serializeProduct(updated[0]) : null;
  } catch (error) {
    console.error('updateProductAdmin failed:', error);
    throw new Error('Failed to update product.', { cause: error });
  }
}

export async function createProductAdmin(input: {
  name: string;
  category: Product['category'];
  audience: Product['audience'];
  priceInr: number;
  gsm: string;
  fit: string;
  fabric: string;
  description: string;
  stockCount: number;
}): Promise<Product> {
  const categoryImageMap: Record<Product['category'], string> = {
    Tees: '/src/assets/images/studio_boxy_tee_1797155786450.jpg',
    Overshirts: '/src/assets/images/studio_twill_overshirt_1797155789268.jpg',
    Hoodies: '/src/assets/images/studio_terry_hoodie_1797155788397.jpg',
    Cargos: '/src/assets/images/studio_utility_cargo_1797155790063.jpg',
    Denim: '/src/assets/images/studio_selvedge_denim_1797155790555.jpg',
    'Shirts & Knits': '/src/assets/images/studio_textured_polo_1797155788668.jpg',
  };

  const slugBase = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const suffix = Math.floor(100 + Math.random() * 900);
  const slug = `${slugBase || 'urban-piece'}-${suffix}`;
  const sku = `UC-NEW-${suffix}`;
  const isBottom = input.category === 'Cargos' || input.category === 'Denim';

  const defaultVariants: ProductVariant[] = [
    { name: 'Studio Earth', hex: '#7A543E', filter: 'none', stock: input.stockCount },
    {
      name: 'Charcoal Slate',
      hex: '#3E3D3B',
      filter: 'saturate(0.15) brightness(0.84) contrast(1.06)',
      stock: Math.max(4, Math.floor(input.stockCount / 2)),
    },
    {
      name: 'Moss Olive',
      hex: '#575D42',
      filter: 'hue-rotate(48deg) saturate(0.82) brightness(0.95)',
      stock: Math.max(4, Math.floor(input.stockCount / 2)),
    },
  ];

  try {
    const [inserted] = await db
      .insert(products)
      .values({
        slug,
        sku,
        name: input.name.trim().slice(0, 120),
        category: input.category,
        audience: input.audience,
        priceInr: Math.max(299, Math.round(input.priceInr)),
        compareAtInr: null,
        gsm: input.gsm.trim().slice(0, 30) || '280 GSM',
        fit: input.fit.trim().slice(0, 60) || 'Relaxed Modern',
        fabric: input.fabric.trim().slice(0, 100) || '100% Combed Cotton',
        description:
          input.description.trim().slice(0, 500) ||
          'Limited studio release crafted for Urban Collection Pehowa & Karnal.',
        imageUrl: categoryImageMap[input.category] ?? categoryImageMap.Tees,
        baseFilter: 'none',
        variantsJson: JSON.stringify(defaultVariants),
        sizesJson: JSON.stringify(
          isBottom
            ? ['28', '30', '32', '34', '36']
            : ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        ),
        stockCount: Math.max(0, Math.round(input.stockCount)),
        featured: false,
        active: true,
      })
      .returning();
    return serializeProduct(inserted);
  } catch (error) {
    console.error('createProductAdmin failed:', error);
    throw new Error('Failed to add product to catalog.', { cause: error });
  }
}

export async function createStoreAppointment(input: {
  storeName: string;
  customerName: string;
  customerPhone: string;
  preferredDate: string;
  notes: string;
}) {
  try {
    const [created] = await db
      .insert(storeAppointments)
      .values({
        storeName: input.storeName.slice(0, 120),
        customerName: input.customerName.slice(0, 100),
        customerPhone: input.customerPhone.slice(0, 24),
        preferredDate: input.preferredDate.slice(0, 40),
        notes: input.notes.slice(0, 300),
      })
      .returning();
    return created;
  } catch (error) {
    console.error('createStoreAppointment failed:', error);
    throw new Error('Failed to reserve store fitting appointment.', {
      cause: error,
    });
  }
}
