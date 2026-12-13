import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  LogIn,
  LogOut,
  PackageSearch,
  Save,
  User as UserIcon,
} from 'lucide-react';
import type { OrderRecord, UserProfile } from '../types/store.ts';
import { authFetch } from '../lib/firebase.ts';
import { formatInr, formatOrderDate } from '../lib/format.ts';

interface AccountPageProps {
  userProfile: UserProfile | null;
  orders: OrderRecord[];
  authLoading: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onProfileUpdated: (profile: UserProfile) => void;
  onRefreshAccount: () => Promise<void>;
  onOpenAdmin: () => void;
}

interface PublicTrackedOrder {
  orderNumber: string;
  status: string;
  fulfillmentType: string;
  pickupStore: string;
  shippingCity: string;
  shippingState: string;
  paymentMethod: string;
  totalInr: number;
  createdAt: string;
  itemCount: number;
  items: Array<{
    productName: string;
    variantName: string;
    size: string;
    quantity: number;
  }>;
}

const ORDER_STAGES = ['Confirmed', 'Packing', 'Dispatched', 'Delivered'];

export function AccountPage({
  userProfile,
  orders,
  authLoading,
  onSignIn,
  onSignOut,
  onProfileUpdated,
  onRefreshAccount,
  onOpenAdmin,
}: AccountPageProps) {
  const [name, setName] = useState(userProfile?.name ?? '');
  const [phone, setPhone] = useState(userProfile?.phone ?? '');
  const [defaultAddress, setDefaultAddress] = useState(
    userProfile?.defaultAddress ?? '',
  );
  const [defaultCity, setDefaultCity] = useState(
    userProfile?.defaultCity ?? 'Karnal',
  );
  const [defaultPincode, setDefaultPincode] = useState(
    userProfile?.defaultPincode ?? '132001',
  );
  const [preferredStore, setPreferredStore] = useState(
    userProfile?.preferredStore ?? 'Karnal Sector 12 Flagship',
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Public Order Tracker
  const [trackCode, setTrackCode] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<PublicTrackedOrder | null>(
    null,
  );
  const [trackError, setTrackError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name);
      setPhone(userProfile.phone);
      setDefaultAddress(userProfile.defaultAddress);
      setDefaultCity(userProfile.defaultCity || 'Karnal');
      setDefaultPincode(userProfile.defaultPincode || '132001');
      setPreferredStore(
        userProfile.preferredStore || 'Karnal Sector 12 Flagship',
      );
    }
  }, [userProfile]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    setProfileError(null);
    try {
      const res = await authFetch('/api/account/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name,
          phone,
          defaultAddress,
          defaultCity,
          defaultPincode,
          preferredStore,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save profile.');
      onProfileUpdated(data.user);
      setProfileSaved(true);
      window.setTimeout(() => setProfileSaved(false), 2500);
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Unable to save profile.',
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleTrackLookup = async (e: FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    setTrackedOrder(null);
    if (!trackCode.trim()) return;
    setTracking(true);
    try {
      const res = await fetch(
        `/api/orders/track/${encodeURIComponent(trackCode.trim())}`,
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order not found.');
      setTrackedOrder(data.order);
    } catch (err) {
      setTrackError(
        err instanceof Error ? err.message : 'Unable to find that order.',
      );
    } finally {
      setTracking(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
        <div>
          <p className="text-sm text-muted">
            Urban Collection Membership · Accounts &amp; Dispatch Ledger
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold uppercase text-ink sm:text-5xl">
            Your Account
          </h1>
        </div>

        {userProfile && (
          <div className="flex flex-wrap items-center gap-3">
            {userProfile.role === 'admin' && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="min-h-[42px] border border-rust px-4 text-sm font-medium text-rust hover:bg-rust hover:text-surface transition-colors cursor-pointer"
              >
                Open Admin Studio
              </button>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-[42px] items-center gap-2 border border-line bg-surface px-4 text-sm text-ink hover:border-ink transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Auth Card or Member Profile */}
        <div className="lg:col-span-5 space-y-8">
          {authLoading ? (
            <div className="border border-line bg-surface p-8 text-sm text-muted">
              Verifying session...
            </div>
          ) : !userProfile ? (
            <div className="border border-line bg-surface p-8">
              <UserIcon className="h-7 w-7 stroke-[1.4] text-rust" />
              <h2 className="mt-4 font-display text-3xl font-bold uppercase text-ink">
                Sign In to Your Archive
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Sync your Haryana delivery address, review every past order, and speed
                through our four-step checkout with Google Sign-In.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 bg-ink px-6 text-sm font-medium text-surface hover:bg-rust transition-colors cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                <span>Continue with Google</span>
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSaveProfile}
              className="border border-line bg-surface p-6 sm:p-8 space-y-5"
            >
              <div className="border-b border-line pb-4">
                <p className="font-mono text-xs text-muted">
                  {userProfile.email} · {userProfile.role === 'admin' ? 'Store Owner' : 'Member'}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold uppercase text-ink">
                  Saved Dispatch Profile
                </h2>
              </div>

              {profileError && (
                <p className="text-sm text-rust">{profileError}</p>
              )}

              <div className="space-y-4">
                <label className="block">
                  <span className="text-xs text-muted">Full Name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-muted">Mobile Number</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98120 00000"
                    className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-muted">Default Delivery Address</span>
                  <input
                    type="text"
                    value={defaultAddress}
                    onChange={(e) => setDefaultAddress(e.target.value)}
                    placeholder="House / Sector / Landmark"
                    className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs text-muted">City</span>
                    <input
                      type="text"
                      value={defaultCity}
                      onChange={(e) => setDefaultCity(e.target.value)}
                      className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 text-sm text-ink focus:border-ink focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-muted">PIN Code</span>
                    <input
                      type="text"
                      value={defaultPincode}
                      onChange={(e) => setDefaultPincode(e.target.value)}
                      className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 font-mono text-sm text-ink focus:border-ink focus:outline-none"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="text-xs text-muted">Preferred Haryana Studio</span>
                  <select
                    value={preferredStore}
                    onChange={(e) => setPreferredStore(e.target.value)}
                    className="mt-1 w-full min-h-[42px] border border-line bg-canvas px-3 text-sm text-ink focus:border-ink focus:outline-none"
                  >
                    <option value="Karnal Sector 12 Flagship">
                      Karnal Sector 12 Flagship
                    </option>
                    <option value="Pehowa Main Bazaar Studio">
                      Pehowa Main Bazaar Studio
                    </option>
                  </select>
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex min-h-[44px] items-center gap-2 bg-ink px-5 text-sm text-surface hover:bg-rust transition-colors cursor-pointer"
              >
                {profileSaved ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Profile Saved</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>{savingProfile ? 'Saving...' : 'Save Changes'}</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Public / Guest Order Number Lookup */}
          <div className="border border-line bg-surface p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <PackageSearch className="h-5 w-5 text-olive" />
              <h2 className="font-display text-2xl font-bold uppercase text-ink">
                Track Order by Number
              </h2>
            </div>
            <p className="mt-1.5 text-sm text-muted">
              Check live dispatch progress for any guest or member order.
            </p>
            <form onSubmit={handleTrackLookup} className="mt-4 flex gap-2">
              <input
                type="text"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                placeholder="UC-26104829"
                className="flex-1 min-h-[44px] border border-line bg-canvas px-3.5 font-mono text-sm uppercase text-ink focus:border-ink focus:outline-none"
              />
              <button
                type="submit"
                disabled={tracking}
                className="min-h-[44px] bg-rust px-5 text-sm font-medium text-surface hover:bg-rust-dark transition-colors cursor-pointer"
              >
                {tracking ? 'Finding...' : 'Track'}
              </button>
            </form>

            {trackError && (
              <p className="mt-3 text-sm text-rust">{trackError}</p>
            )}

            {trackedOrder && (
              <div className="mt-5 border-t border-line pt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-medium text-ink">
                    {trackedOrder.orderNumber}
                  </span>
                  <span className="font-mono text-xs uppercase text-olive">
                    {trackedOrder.status}
                  </span>
                </div>
                <p className="text-xs text-muted">
                  Placed {formatOrderDate(trackedOrder.createdAt)} ·{' '}
                  {trackedOrder.fulfillmentType === 'pickup'
                    ? trackedOrder.pickupStore
                    : `${trackedOrder.shippingCity}, ${trackedOrder.shippingState}`}
                </p>
                <ul className="space-y-1 text-xs text-ink">
                  {trackedOrder.items.map((item, idx) => (
                    <li key={idx}>
                      {item.productName} ({item.variantName}, {item.size}) ×{' '}
                      {item.quantity}
                    </li>
                  ))}
                </ul>
                <p className="font-mono text-sm font-medium text-ink tabular-nums">
                  Total: {formatInr(trackedOrder.totalInr)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Order History Ledger */}
        <div className="lg:col-span-7">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <h2 className="font-display text-3xl font-bold uppercase text-ink">
              Order History
            </h2>
            {userProfile && (
              <button
                type="button"
                onClick={onRefreshAccount}
                className="text-xs font-mono text-muted hover:text-ink cursor-pointer"
              >
                Refresh Ledger
              </button>
            )}
          </div>

          {!userProfile ? (
            <div className="mt-6 border border-line bg-surface p-10 text-center">
              <p className="text-base text-muted">
                Sign in with Google to view orders saved under your Urban Collection
                account, or use the Order Number tracker on the left.
              </p>
            </div>
          ) : orders.length === 0 ? (
            <div className="mt-6 border border-line bg-surface p-10 text-center">
              <p className="font-display text-2xl uppercase text-ink">
                No Orders Recorded Yet
              </p>
              <p className="mt-2 text-sm text-muted">
                Once you complete checkout, your stamped dispatch receipts appear here.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {orders.map((order) => {
                const currentStageIndex = Math.max(
                  0,
                  ORDER_STAGES.findIndex((s) =>
                    order.status.toLowerCase().includes(s.toLowerCase()),
                  ),
                );
                return (
                  <article
                    key={order.id}
                    className="border border-line bg-surface p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
                      <div>
                        <p className="font-mono text-sm font-medium text-ink">
                          {order.orderNumber}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {formatOrderDate(order.createdAt)} ·{' '}
                          {order.paymentMethod.toUpperCase()} ·{' '}
                          {order.fulfillmentType === 'pickup'
                            ? order.pickupStore
                            : `${order.shippingCity}, ${order.shippingState}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-base font-medium text-ink tabular-nums">
                          {formatInr(order.totalInr)}
                        </p>
                        <p className="font-mono text-xs text-olive">
                          {order.status}
                        </p>
                      </div>
                    </div>

                    {/* Visual Stage Progress */}
                    {order.status !== 'Cancelled' && (
                      <div className="mt-4 grid grid-cols-4 gap-2 text-[11px] font-mono">
                        {ORDER_STAGES.map((stage, idx) => {
                          const reached = idx <= currentStageIndex;
                          return (
                            <div key={stage}>
                              <div
                                className={`h-1 w-full ${
                                  reached ? 'bg-olive' : 'bg-line'
                                }`}
                              />
                              <span
                                className={`mt-1 block ${
                                  reached ? 'text-ink' : 'text-muted'
                                }`}
                              >
                                {stage}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Line Items */}
                    <ul className="mt-5 divide-y divide-line text-sm">
                      {order.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-4 py-2.5"
                        >
                          <div>
                            <p className="font-medium text-ink">
                              {item.productName} × {item.quantity}
                            </p>
                            <p className="text-xs text-muted">
                              {item.variantName} · Size {item.size}
                            </p>
                          </div>
                          <span className="font-mono text-xs tabular-nums text-ink">
                            {formatInr(item.unitPriceInr * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
