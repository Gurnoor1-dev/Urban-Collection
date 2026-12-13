import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  LogIn,
  Plus,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { SPRING_SNAPPY } from './MotionPrimitives.tsx';
import type {
  AdminOverview,
  OrderRecord,
  Product,
  UserProfile,
} from '../types/store.ts';
import { authFetch } from '../lib/firebase.ts';
import { formatInr, formatOrderDate } from '../lib/format.ts';

interface AdminPanelProps {
  userProfile: UserProfile | null;
  authLoading: boolean;
  onSignIn: () => Promise<void>;
  onCatalogMutated: () => Promise<void>;
}

const ORDER_STATUSES = [
  'Confirmed',
  'Packing',
  'Dispatched',
  'Ready for Pickup',
  'Delivered',
  'Cancelled',
];

const CATEGORIES: Product['category'][] = [
  'Tees',
  'Overshirts',
  'Hoodies',
  'Cargos',
  'Denim',
  'Shirts & Knits',
];

export function AdminPanel({
  userProfile,
  authLoading,
  onSignIn,
  onCatalogMutated,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'catalog'>(
    'overview',
  );
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Add New Product Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<Product['category']>('Tees');
  const [newAudience, setNewAudience] =
    useState<Product['audience']>('Teens & Men');
  const [newPrice, setNewPrice] = useState('1899');
  const [newGsm, setNewGsm] = useState('280 GSM');
  const [newFit, setNewFit] = useState('Boxy Relaxed');
  const [newFabric, setNewFabric] = useState('100% Combed Cotton');
  const [newStock, setNewStock] = useState('25');
  const [newDesc, setNewDesc] = useState('');

  const isAdmin = userProfile?.role === 'admin';

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/overview');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load admin data.');
      setOverview(data.overview);
      setOrders(data.orders);
      setProducts(data.products);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load admin studio.',
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2600);
  };

  const handleStatusChange = async (orderId: number, status: string) => {
    try {
      const res = await authFetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed.');
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? data.order : o)),
      );
      showToast(`Order ${data.order.orderNumber} updated to ${status}`);
      loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleQuickProductUpdate = async (
    productId: number,
    patch: Partial<{
      priceInr: number;
      stockCount: number;
      featured: boolean;
      active: boolean;
    }>,
  ) => {
    try {
      const res = await authFetch(`/api/admin/products/${productId}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed.');
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? data.product : p)),
      );
      await onCatalogMutated();
      showToast(`Updated ${data.product.name}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Product update failed.');
    }
  };

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const res = await authFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          name: newName,
          category: newCategory,
          audience: newAudience,
          priceInr: Number(newPrice),
          gsm: newGsm,
          fit: newFit,
          fabric: newFabric,
          stockCount: Number(newStock),
          description: newDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Create failed.');
      setProducts((prev) => [...prev, data.product]);
      setShowAddModal(false);
      setNewName('');
      setNewDesc('');
      await onCatalogMutated();
      await loadAdminData();
      showToast(`Added ${data.product.name} to live catalog`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add product.');
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-muted">
        Verifying admin credentials...
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20">
        <div className="border border-line bg-surface p-8 text-center">
          <h1 className="font-display text-3xl font-bold uppercase text-ink">
            Urban Collection Admin Studio
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Sign in with the store owner Google account to manage live orders,
            update dispatch statuses, and edit studio inventory.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2.5 bg-ink px-6 text-sm font-medium text-surface hover:bg-rust transition-colors cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            <span>Sign In with Google</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20">
        <div className="border border-rust/40 bg-surface p-8 text-center">
          <ShieldAlert className="mx-auto h-7 w-7 text-rust" />
          <h1 className="mt-4 font-display text-3xl font-bold uppercase text-ink">
            Admin Access Restricted
          </h1>
          <p className="mt-2 text-sm text-muted">
            Signed in as <span className="font-mono text-ink">{userProfile.email}</span>.
            Only authorized Urban Collection store managers can access the back-office ledger.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12 lg:py-14">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-6">
        <div>
          <p className="font-mono text-xs text-muted">
            Pehowa &amp; Karnal Operations · Signed in as {userProfile.email}
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-bold uppercase text-ink sm:text-5xl">
            Admin Studio
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadAdminData}
            disabled={loading}
            className="inline-flex min-h-[40px] items-center gap-2 border border-line bg-surface px-4 text-xs font-mono text-ink hover:border-ink cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex min-h-[40px] items-center gap-2 bg-rust px-4 text-xs font-medium text-surface hover:bg-rust-dark cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Garment</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex items-center gap-2 border-b border-line">
        {(
          [
            ['overview', 'Overview'],
            ['orders', `Orders (${orders.length})`],
            ['catalog', `Catalog (${products.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`relative px-4 py-3 text-sm transition-colors cursor-pointer ${
              activeTab === key
                ? 'font-medium text-ink'
                : 'text-muted hover:text-ink'
            }`}
          >
            {label}
            {activeTab === key && (
              <motion.span
                layoutId="admin-tab-line"
                transition={SPRING_SNAPPY}
                className="absolute inset-x-0 bottom-0 h-[2px] bg-rust"
              />
            )}
          </button>
        ))}
      </div>

      {notice && (
        <div className="mt-5 flex items-center gap-2 border border-olive bg-surface px-4 py-3 text-sm text-ink">
          <Check className="h-4 w-4 text-olive" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div className="mt-5 border border-rust bg-surface px-4 py-3 text-sm text-rust">
          {error}
        </div>
      )}

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && overview && (
        <div className="mt-8 space-y-10">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-line bg-surface p-6">
              <p className="font-mono text-xs text-muted">Gross Revenue</p>
              <p className="mt-2 font-display text-4xl font-bold text-ink tabular-nums">
                {formatInr(overview.totalRevenueInr)}
              </p>
              <p className="mt-1 text-xs text-muted">Active non-cancelled orders</p>
            </div>
            <div className="border border-line bg-surface p-6">
              <p className="font-mono text-xs text-muted">Total Orders</p>
              <p className="mt-2 font-display text-4xl font-bold text-ink tabular-nums">
                {overview.totalOrders}
              </p>
              <p className="mt-1 text-xs text-muted">
                {overview.pendingOrders} awaiting packing/dispatch
              </p>
            </div>
            <div className="border border-line bg-surface p-6">
              <p className="font-mono text-xs text-muted">Catalog Pieces</p>
              <p className="mt-2 font-display text-4xl font-bold text-ink tabular-nums">
                {overview.totalProducts}
              </p>
              <p className="mt-1 text-xs text-muted">Across 6 apparel categories</p>
            </div>
            <div className="border border-line bg-surface p-6">
              <p className="font-mono text-xs text-muted">Registered Accounts</p>
              <p className="mt-2 font-display text-4xl font-bold text-ink tabular-nums">
                {overview.totalCustomers}
              </p>
              <p className="mt-1 text-xs text-muted">Verified Google Sign-In members</p>
            </div>
          </div>

          <div className="border border-line bg-surface p-6">
            <h2 className="font-display text-2xl font-bold uppercase text-ink">
              Category Distribution
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {Object.entries(overview.categoryCounts).map(([cat, count]) => (
                <div key={cat} className="border border-line bg-canvas p-4">
                  <p className="text-xs text-muted">{cat}</p>
                  <p className="mt-1 font-mono text-2xl font-medium text-ink tabular-nums">
                    {count}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS LEDGER */}
      {activeTab === 'orders' && (
        <div className="mt-8">
          {orders.length === 0 ? (
            <div className="border border-line bg-surface p-12 text-center text-sm text-muted">
              No customer orders placed yet. Complete a test checkout to see live order
              records here.
            </div>
          ) : (
            <div className="overflow-x-auto border border-line bg-surface">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-canvas font-mono text-xs uppercase text-muted">
                  <tr>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Fulfillment</th>
                    <th className="px-4 py-3">Items</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {orders.map((order) => (
                    <tr key={order.id} className="align-top">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <p className="font-mono font-medium text-ink">
                          {order.orderNumber}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-muted">
                          {formatOrderDate(order.createdAt)} ·{' '}
                          {order.paymentMethod.toUpperCase()}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-ink">{order.customerName}</p>
                        <p className="text-xs text-muted">{order.customerPhone}</p>
                        <p className="text-xs text-muted">{order.customerEmail}</p>
                      </td>
                      <td className="px-4 py-4 text-xs text-muted">
                        {order.fulfillmentType === 'pickup' ? (
                          <span className="text-ink font-medium">
                            Pickup: {order.pickupStore}
                          </span>
                        ) : (
                          <span>
                            {order.shippingAddress}, {order.shippingCity}{' '}
                            {order.shippingPincode}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs text-ink">
                        <ul className="space-y-1">
                          {order.items.map((item) => (
                            <li key={item.id}>
                              {item.productName} ({item.size}, {item.variantName}) ×
                              {item.quantity}
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-4 py-4 text-right font-mono font-medium tabular-nums text-ink whitespace-nowrap">
                        {formatInr(order.totalInr)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <select
                          aria-label={`Update status for ${order.orderNumber}`}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value)
                          }
                          className="min-h-[36px] border border-line bg-canvas px-2.5 font-mono text-xs text-ink focus:border-ink focus:outline-none cursor-pointer"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CATALOG & INVENTORY */}
      {activeTab === 'catalog' && (
        <div className="mt-8 overflow-x-auto border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-canvas font-mono text-xs uppercase text-muted">
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Garment</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price (INR)</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Visibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3.5 font-mono text-xs text-muted whitespace-nowrap">
                    {p.sku}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-ink">{p.name}</p>
                    <p className="text-xs text-muted">
                      {p.gsm} · {p.audience}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-muted whitespace-nowrap">
                    {p.category}
                  </td>
                  <td className="px-4 py-3.5">
                    <input
                      type="number"
                      defaultValue={p.priceInr}
                      onBlur={(e) => {
                        const val = Number(e.target.value);
                        if (val >= 199 && val !== p.priceInr) {
                          handleQuickProductUpdate(p.id, { priceInr: val });
                        }
                      }}
                      className="w-24 border border-line bg-canvas px-2 py-1 font-mono text-xs tabular-nums text-ink focus:border-ink focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <input
                      type="number"
                      defaultValue={p.stockCount}
                      onBlur={(e) => {
                        const val = Number(e.target.value);
                        if (val >= 0 && val !== p.stockCount) {
                          handleQuickProductUpdate(p.id, { stockCount: val });
                        }
                      }}
                      className="w-20 border border-line bg-canvas px-2 py-1 font-mono text-xs tabular-nums text-ink focus:border-ink focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleQuickProductUpdate(p.id, {
                            featured: !p.featured,
                          })
                        }
                        className={`border px-2.5 py-1 font-mono text-[11px] cursor-pointer ${
                          p.featured
                            ? 'border-rust bg-rust text-surface'
                            : 'border-line text-muted hover:text-ink'
                        }`}
                      >
                        {p.featured ? 'Featured' : 'Standard'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleQuickProductUpdate(p.id, { active: !p.active })
                        }
                        className={`border px-2.5 py-1 font-mono text-[11px] cursor-pointer ${
                          p.active
                            ? 'border-olive text-olive'
                            : 'border-line text-muted'
                        }`}
                      >
                        {p.active ? 'Live' : 'Hidden'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Garment Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add new garment to catalog"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg border border-line bg-surface p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h2 className="font-display text-2xl font-bold uppercase text-ink">
                Add Studio Garment
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-muted hover:text-ink cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateProduct} className="mt-5 space-y-4">
              <label className="block">
                <span className="text-xs text-muted">Garment Title</span>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Panipat Heavy Ribbed Crewneck"
                  className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 text-sm text-ink"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-muted">Category</span>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as Product['category'])
                    }
                    className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 text-sm text-ink"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs text-muted">Audience</span>
                  <select
                    value={newAudience}
                    onChange={(e) =>
                      setNewAudience(e.target.value as Product['audience'])
                    }
                    className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 text-sm text-ink"
                  >
                    <option value="Teens & Men">Teens &amp; Men</option>
                    <option value="Teens">Teens</option>
                    <option value="Men">Men</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="text-xs text-muted">Price (₹)</span>
                  <input
                    type="number"
                    required
                    min={299}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 font-mono text-sm text-ink"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-muted">GSM / Weight</span>
                  <input
                    type="text"
                    value={newGsm}
                    onChange={(e) => setNewGsm(e.target.value)}
                    className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 text-sm text-ink"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-muted">Stock Qty</span>
                  <input
                    type="number"
                    min={0}
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 font-mono text-sm text-ink"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-muted">Fit</span>
                  <input
                    type="text"
                    value={newFit}
                    onChange={(e) => setNewFit(e.target.value)}
                    className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 text-sm text-ink"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-muted">Fabric</span>
                  <input
                    type="text"
                    value={newFabric}
                    onChange={(e) => setNewFabric(e.target.value)}
                    className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 text-sm text-ink"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-xs text-muted">Description</span>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="mt-1 w-full border border-line bg-canvas p-3 text-sm text-ink"
                />
              </label>
              <button
                type="submit"
                className="min-h-[46px] w-full bg-rust text-sm font-medium text-surface hover:bg-rust-dark transition-colors cursor-pointer"
              >
                Publish to Live Catalog
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
