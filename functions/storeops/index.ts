import { Hono } from 'hono';
import { Pool } from 'pg';
import { attachDatabasePool } from '@neon/functions';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, idleTimeoutMillis: 20_000, ssl: { rejectUnauthorized: false } });
attachDatabasePool(pool);
const app = new Hono();
const authBase = process.env.NEON_AUTH_BASE_URL;
const jwks = authBase ? createRemoteJWKSet(new URL(`${authBase.replace(/\/$/, '')}/.well-known/jwks.json`)) : null;
async function isAdmin(header: string | undefined) {
  if (!header || !jwks) return false;
  try {
    const token = header.replace(/^Bearer\s+/i, '');
    const { payload } = await jwtVerify(token, jwks, { algorithms: ['EdDSA', 'ES256', 'RS256'] });
    if (!payload.sub) return false;
    const { rows } = await pool.query('SELECT role FROM profiles WHERE user_id=$1 LIMIT 1', [payload.sub]);
    return rows[0]?.role === 'admin';
  } catch { return false; }
}
app.get('/health', (c) => c.json({ ok: true, service: 'urban-collection-storeops', runtime: 'neon-functions' }));
app.post('/inventory/release-expired', async (c) => {
  if (!await isAdmin(c.req.header('authorization'))) return c.json({ error: 'Admin authorization required' }, 403);
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  if (!keyId.startsWith('rzp_test_') || keySecret.length < 10) return c.json({ error: 'Razorpay Test credentials are required before reservations can be reconciled.' }, 503);
  const client = await pool.connect();
  let released = 0; let confirmed = 0; let skipped = 0;
  try {
    await client.query('BEGIN');
    const { rows } = await client.query("SELECT id, order_number, razorpay_order_id, total_inr, status FROM orders WHERE status='pending_payment' AND payment_status='pending' AND expires_at < now() ORDER BY expires_at LIMIT 50 FOR UPDATE SKIP LOCKED");
    for (const order of rows) {
      let providerPayments: any[] = [];
      try {
        const response = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(order.razorpay_order_id)}/payments`, { headers: { Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}` }, cache: 'no-store' });
        if (!response.ok) { skipped++; continue; }
        const result = await response.json() as { items?: any[] };
        providerPayments = result.items || [];
      } catch { skipped++; continue; }
      const captured = providerPayments.find(p => p.status === 'captured' && p.amount === order.total_inr * 100 && p.currency === 'INR');
      if (captured) {
        await client.query("UPDATE orders SET status='confirmed', payment_status='paid', razorpay_payment_id=$1, paid_at=now(), updated_at=now() WHERE id=$2", [captured.id, order.id]);
        await client.query("INSERT INTO order_events(order_id,from_status,to_status,note) VALUES($1,'pending_payment','confirmed','Razorpay captured payment recovered during reservation reconciliation.')", [order.id]);
        confirmed++; continue;
      }
      if (providerPayments.some(p => ['authorized','created'].includes(p.status))) { skipped++; continue; }
      const items = await client.query('SELECT variant_id, quantity FROM order_items WHERE order_id=$1', [order.id]);
      for (const item of items.rows) await client.query('UPDATE product_variants SET stock_count=stock_count+$1, updated_at=now() WHERE id=$2', [item.quantity, item.variant_id]);
      await client.query("UPDATE orders SET status='cancelled', payment_status='failed', updated_at=now() WHERE id=$1", [order.id]);
      await client.query("INSERT INTO order_events(order_id,from_status,to_status,note) VALUES($1,'pending_payment','cancelled','Expired unpaid reservation released after Razorpay payment lookup.')", [order.id]);
      released++;
    }
    await client.query('COMMIT');
    return c.json({ released, confirmed, skipped });
  } catch {
    await client.query('ROLLBACK').catch(() => {});
    return c.json({ error: 'Inventory reconciliation failed.' }, 500);
  } finally { client.release(); }
});
export default app;
