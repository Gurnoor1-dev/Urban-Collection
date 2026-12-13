import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  createOrder,
  createProductAdmin,
  createStoreAppointment,
  getAdminOverview,
  getOrdersForUser,
  getProductBySlug,
  listAllOrdersAdmin,
  listProducts,
  trackOrderPublic,
  updateOrderStatusAdmin,
  updateProductAdmin,
  updateUserProfile,
} from './src/db/queries.ts';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env['PORT']) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // --- Public Catalog Routes ---
  app.get('/api/products', async (_req, res) => {
    try {
      const items = await listProducts(false);
      res.json({ products: items });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load catalog.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/products/:slug', async (req, res) => {
    try {
      const product = await getProductBySlug(String(req.params['slug'] ?? ''));
      if (!product) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json({ product });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load product.';
      res.status(500).json({ error: message });
    }
  });

  // --- Customer Account & Auth Sync Routes ---
  app.get('/api/account/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const orders = await getOrdersForUser(req.dbUser!.id);
      res.json({ user: req.dbUser, orders });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load account.';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/account/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body ?? {};
      const updated = await updateUserProfile(req.dbUser!.id, {
        name: String(body.name ?? '').trim(),
        phone: String(body.phone ?? '').trim(),
        defaultAddress: String(body.defaultAddress ?? '').trim(),
        defaultCity: String(body.defaultCity ?? '').trim(),
        defaultPincode: String(body.defaultPincode ?? '').trim(),
        preferredStore: String(body.preferredStore ?? '').trim(),
      });
      res.json({ user: updated });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to update profile.';
      res.status(500).json({ error: message });
    }
  });

  // --- Checkout & Order Tracking Routes ---
  app.post('/api/orders', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body ?? {};
      const items = Array.isArray(body.items) ? body.items : [];
      if (items.length === 0) {
        res.status(400).json({ error: 'Your bag is empty.' });
        return;
      }
      const customerName = String(body.customerName ?? '').trim();
      const customerEmail = String(body.customerEmail ?? '').trim();
      const customerPhone = String(body.customerPhone ?? '').trim();
      if (!customerName || !customerEmail || !customerPhone) {
        res
          .status(400)
          .json({ error: 'Please complete your contact details.' });
        return;
      }

      const fulfillmentType =
        body.fulfillmentType === 'pickup' ? 'pickup' : 'delivery';
      if (
        fulfillmentType === 'delivery' &&
        (!String(body.shippingAddress ?? '').trim() ||
          !String(body.shippingCity ?? '').trim())
      ) {
        res
          .status(400)
          .json({ error: 'Please provide a valid delivery address and city.' });
        return;
      }

      const paymentMethod =
        body.paymentMethod === 'card' || body.paymentMethod === 'cod'
          ? body.paymentMethod
          : 'upi';

      const shippingMethod =
        fulfillmentType === 'pickup'
          ? 'pickup'
          : body.shippingMethod === 'haryana-express'
            ? 'haryana-express'
            : 'standard';

      const packagingOption =
        body.packagingOption === 'canvas-tote'
          ? 'canvas-tote'
          : 'archival-kraft';

      const order = await createOrder({
        userId: req.dbUser?.id ?? null,
        customerName,
        customerEmail,
        customerPhone,
        fulfillmentType,
        pickupStore: String(body.pickupStore ?? ''),
        shippingAddress: String(body.shippingAddress ?? ''),
        shippingCity: String(body.shippingCity ?? ''),
        shippingState: String(body.shippingState ?? 'Haryana'),
        shippingPincode: String(body.shippingPincode ?? ''),
        shippingMethod,
        packagingOption,
        giftNote: String(body.giftNote ?? ''),
        paymentMethod,
        items: items.map((i: Record<string, unknown>) => ({
          productId: Number(i['productId']),
          variantName: String(i['variantName'] ?? 'Standard'),
          variantHex: String(i['variantHex'] ?? '#5C4A3B'),
          size: String(i['size'] ?? 'M'),
          quantity: Number(i['quantity'] ?? 1),
        })),
      });

      res.status(201).json({ order });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to place order.';
      res.status(400).json({ error: message });
    }
  });

  app.get('/api/orders/track/:orderNumber', async (req, res) => {
    try {
      const orderNumber = String(req.params['orderNumber'] ?? '').trim();
      if (!orderNumber) {
        res.status(400).json({ error: 'Order number is required.' });
        return;
      }
      const tracked = await trackOrderPublic(orderNumber);
      if (!tracked) {
        res.status(404).json({ error: 'No order found with that number.' });
        return;
      }
      res.json({ order: tracked });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to track order.';
      res.status(500).json({ error: message });
    }
  });

  // --- Store Fitting Appointments ---
  app.post('/api/appointments', async (req, res) => {
    try {
      const body = req.body ?? {};
      const storeName = String(body.storeName ?? '').trim();
      const customerName = String(body.customerName ?? '').trim();
      const customerPhone = String(body.customerPhone ?? '').trim();
      const preferredDate = String(body.preferredDate ?? '').trim();
      if (!storeName || !customerName || !customerPhone || !preferredDate) {
        res
          .status(400)
          .json({ error: 'Please complete all appointment fields.' });
        return;
      }
      const appointment = await createStoreAppointment({
        storeName,
        customerName,
        customerPhone,
        preferredDate,
        notes: String(body.notes ?? ''),
      });
      res.status(201).json({ appointment });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to book appointment.';
      res.status(500).json({ error: message });
    }
  });

  // --- Admin Panel Routes (Protected by Firebase Auth + Admin Role) ---
  app.get(
    '/api/admin/overview',
    requireAuth,
    requireAdmin,
    async (_req, res) => {
      try {
        const [overview, orders, products] = await Promise.all([
          getAdminOverview(),
          listAllOrdersAdmin(),
          listProducts(true),
        ]);
        res.json({ overview, orders, products });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to load admin data.';
        res.status(500).json({ error: message });
      }
    },
  );

  app.patch(
    '/api/admin/orders/:id',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const orderId = Number(req.params['id']);
        const status = String(req.body?.status ?? '');
        if (!Number.isFinite(orderId)) {
          res.status(400).json({ error: 'Invalid order ID.' });
          return;
        }
        const updated = await updateOrderStatusAdmin(orderId, status);
        if (!updated) {
          res.status(404).json({ error: 'Order not found.' });
          return;
        }
        res.json({ order: updated });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to update order.';
        res.status(400).json({ error: message });
      }
    },
  );

  app.patch(
    '/api/admin/products/:id',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const productId = Number(req.params['id']);
        if (!Number.isFinite(productId)) {
          res.status(400).json({ error: 'Invalid product ID.' });
          return;
        }
        const body = req.body ?? {};
        const updated = await updateProductAdmin(productId, {
          priceInr:
            body.priceInr !== undefined ? Number(body.priceInr) : undefined,
          stockCount:
            body.stockCount !== undefined ? Number(body.stockCount) : undefined,
          featured:
            body.featured !== undefined ? Boolean(body.featured) : undefined,
          active: body.active !== undefined ? Boolean(body.active) : undefined,
          name: body.name !== undefined ? String(body.name) : undefined,
        });
        if (!updated) {
          res.status(404).json({ error: 'Product not found.' });
          return;
        }
        res.json({ product: updated });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to update product.';
        res.status(400).json({ error: message });
      }
    },
  );

  app.post(
    '/api/admin/products',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const body = req.body ?? {};
        if (!String(body.name ?? '').trim()) {
          res.status(400).json({ error: 'Product name is required.' });
          return;
        }
        const created = await createProductAdmin({
          name: String(body.name),
          category: body.category || 'Tees',
          audience: body.audience || 'Teens & Men',
          priceInr: Number(body.priceInr) || 1999,
          gsm: String(body.gsm || '280 GSM'),
          fit: String(body.fit || 'Relaxed Boxy'),
          fabric: String(body.fabric || '100% Combed Cotton'),
          description: String(body.description || ''),
          stockCount: Number(body.stockCount) || 20,
        });
        res.status(201).json({ product: created });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to create product.';
        res.status(400).json({ error: message });
      }
    },
  );

  // --- Vite Dev Middleware or Production Static Serving ---
  const isProd = process.env['NODE_ENV'] === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Urban Collection server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
