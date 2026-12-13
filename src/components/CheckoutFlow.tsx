import { useEffect, useState, type MouseEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
  Gift,
  Lock,
  MapPin,
  Package,
  Printer,
  QrCode,
  ShieldCheck,
  Store,
  Truck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { CartItem, OrderRecord, UserProfile } from '../types/store.ts';
import { formatInr, formatOrderDate } from '../lib/format.ts';
import { optionalAuthFetch } from '../lib/firebase.ts';
import { StudioImage } from './StudioImage.tsx';
import { EASE_EDITORIAL, SPRING_SNAPPY } from './MotionPrimitives.tsx';

interface CheckoutFlowProps {
  items: CartItem[];
  userProfile: UserProfile | null;
  onOrderComplete: (order: OrderRecord) => void;
  onBackToShop: () => void;
  onViewAccount: () => void;
}

const STEPS = [
  { num: 1, title: 'Identity & Destination' },
  { num: 2, title: 'Dispatch & Craft' },
  { num: 3, title: 'Payment Vault' },
  { num: 4, title: 'Stamped Dispatch Pass' },
] as const;

const HARYANA_STORES = [
  {
    name: 'Karnal Sector 12 Flagship',
    address: 'SCO 42, Sector 12 Market, Karnal, Haryana 132001',
    eta: 'Ready in 2 hours · Complimentary alteration desk',
  },
  {
    name: 'Pehowa Main Bazaar Studio',
    address: 'Kurukshetra Road, Near Main Bazaar, Pehowa, Haryana 136128',
    eta: 'Ready in 2 hours · Express try-on suite',
  },
];

export function CheckoutFlow({
  items,
  userProfile,
  onOrderComplete,
  onBackToShop,
  onViewAccount,
}: CheckoutFlowProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1
  const [customerName, setCustomerName] = useState(userProfile?.name || '');
  const [customerEmail, setCustomerEmail] = useState(userProfile?.email || '');
  const [customerPhone, setCustomerPhone] = useState(userProfile?.phone || '');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>(
    'delivery',
  );
  const [pickupStore, setPickupStore] = useState(
    userProfile?.preferredStore || HARYANA_STORES[0].name,
  );
  const [shippingAddress, setShippingAddress] = useState(
    userProfile?.defaultAddress || '',
  );
  const [shippingCity, setShippingCity] = useState(
    userProfile?.defaultCity || 'Karnal',
  );
  const [shippingState, setShippingState] = useState('Haryana');
  const [shippingPincode, setShippingPincode] = useState(
    userProfile?.defaultPincode || '132001',
  );

  // Step 2
  const [shippingMethod, setShippingMethod] = useState<
    'standard' | 'haryana-express' | 'pickup'
  >('standard');
  const [packagingOption, setPackagingOption] = useState<
    'archival-kraft' | 'canvas-tote'
  >('archival-kraft');
  const [giftNote, setGiftNote] = useState('');

  // Step 3
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>(
    'upi',
  );
  const [upiId, setUpiId] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0 });

  // Step 4
  const [error, setError] = useState<string | null>(null);
  const [authorizingStage, setAuthorizingStage] = useState<number>(0);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(
    null,
  );

  useEffect(() => {
    if (userProfile) {
      if (!customerName && userProfile.name) setCustomerName(userProfile.name);
      if (!customerEmail && userProfile.email)
        setCustomerEmail(userProfile.email);
      if (!customerPhone && userProfile.phone)
        setCustomerPhone(userProfile.phone);
      if (!shippingAddress && userProfile.defaultAddress)
        setShippingAddress(userProfile.defaultAddress);
      if (userProfile.defaultCity) setShippingCity(userProfile.defaultCity);
      if (userProfile.defaultPincode)
        setShippingPincode(userProfile.defaultPincode);
    }
  }, [userProfile]);

  const subtotal = items.reduce((s, i) => s + i.priceInr * i.quantity, 0);
  const shippingFee =
    fulfillmentType === 'pickup'
      ? 0
      : shippingMethod === 'haryana-express'
        ? 149
        : subtotal >= 2499
          ? 0
          : 120;
  const packagingFee = packagingOption === 'canvas-tote' ? 149 : 0;
  const grandTotal = subtotal + shippingFee + packagingFee;

  const formatCardDisplay = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    const padded = digits.padEnd(16, '•');
    return `${padded.slice(0, 4)} ${padded.slice(4, 8)} ${padded.slice(8, 12)} ${padded.slice(12, 16)}`;
  };

  const handleCardMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setCardTilt({ rx: -py * 10, ry: px * 12 });
  };

  const validateStep1 = () => {
    if (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim()) {
      setError('Please enter your full name, email, and mobile number.');
      return false;
    }
    if (
      fulfillmentType === 'delivery' &&
      (!shippingAddress.trim() || !shippingCity.trim() || !shippingPincode.trim())
    ) {
      setError('Please fill in your street address, city, and PIN code.');
      return false;
    }
    setError(null);
    return true;
  };

  const handleNextFromStep1 = () => {
    if (!validateStep1()) return;
    if (fulfillmentType === 'pickup') {
      setShippingMethod('pickup');
    } else if (shippingMethod === 'pickup') {
      setShippingMethod('standard');
    }
    setStep(2);
  };

  const handleNextFromStep2 = () => {
    setError(null);
    if (!cardName && customerName) setCardName(customerName);
    setStep(3);
  };

  const handleAuthorizeOrder = async () => {
    if (paymentMethod === 'upi' && !upiId.includes('@')) {
      setError('Enter a simulated UPI handle such as arjun@okhdfcbank.');
      return;
    }
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setError('Complete the simulated card details (16 digits, MM/YY, CVV).');
        return;
      }
    }

    setError(null);
    setStep(4);
    setAuthorizingStage(1);

    try {
      await new Promise((r) => window.setTimeout(r, 420));
      setAuthorizingStage(2);
      await new Promise((r) => window.setTimeout(r, 420));
      setAuthorizingStage(3);

      const response = await optionalAuthFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          customerPhone: customerPhone.trim(),
          fulfillmentType,
          pickupStore: fulfillmentType === 'pickup' ? pickupStore : '',
          shippingAddress:
            fulfillmentType === 'delivery' ? shippingAddress.trim() : '',
          shippingCity:
            fulfillmentType === 'delivery' ? shippingCity.trim() : '',
          shippingState:
            fulfillmentType === 'delivery' ? shippingState.trim() : 'Haryana',
          shippingPincode:
            fulfillmentType === 'delivery' ? shippingPincode.trim() : '',
          shippingMethod:
            fulfillmentType === 'pickup' ? 'pickup' : shippingMethod,
          packagingOption,
          giftNote: giftNote.trim(),
          paymentMethod,
          items: items.map((item) => ({
            productId: item.productId,
            variantName: item.variantName,
            variantHex: item.variantHex,
            size: item.size,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to confirm order.');
      }

      setCompletedOrder(data.order);
      setAuthorizingStage(4);
      onOrderComplete(data.order);
    } catch (err) {
      setAuthorizingStage(0);
      setStep(3);
      setError(
        err instanceof Error
          ? err.message
          : 'Simulated authorization failed. Please retry.',
      );
    }
  };

  if (items.length === 0 && !completedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-bold uppercase text-ink">
          Your Dispatch Bag is Empty
        </h1>
        <p className="mt-3 text-base text-muted">
          Add garments from the Urban Collection studio archive before starting checkout.
        </p>
        <button
          type="button"
          onClick={onBackToShop}
          className="hover-curtain-btn mt-8 bg-ink px-6 py-3 text-sm text-surface hover:bg-rust transition-colors cursor-pointer"
        >
          Return to Collection
        </button>
      </div>
    );
  }

  const displayOrder = completedOrder;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
      {/* Top Checkout Header & 4-Step Editorial Progress Bar */}
      <div className="border-b border-line pb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <motion.button
            type="button"
            whileHover={{ x: -3 }}
            onClick={onBackToShop}
            className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Store</span>
          </motion.button>
          <div className="flex items-center gap-2 font-mono text-xs text-muted">
            <Lock className="h-3.5 w-3.5 text-olive" />
            <span>Simulated Checkout · Orders saved to Urban Collection Ledger</span>
          </div>
        </div>

        <h1 className="mt-5 font-display text-4xl font-bold uppercase tracking-tight text-ink sm:text-5xl">
          Atelier Dispatch Checkout
        </h1>

        {/* Responsive 4-Step Interactive Track */}
        <ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STEPS.map((s) => {
            const done = step > s.num || (s.num === 4 && Boolean(displayOrder));
            const current = step === s.num;
            const clickable = s.num < step && !displayOrder;
            return (
              <li key={s.num}>
                <motion.button
                  type="button"
                  whileHover={clickable ? { y: -2 } : undefined}
                  disabled={!clickable}
                  onClick={() => clickable && setStep(s.num as 1 | 2 | 3)}
                  className={`relative flex w-full items-center gap-3 border px-3.5 py-3 text-left transition-colors ${
                    current
                      ? 'border-ink bg-ink text-surface'
                      : done
                        ? 'border-olive bg-surface text-ink hover:border-ink cursor-pointer'
                        : 'border-line bg-surface/60 text-muted'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center font-mono text-xs ${
                      current
                        ? 'bg-rust text-surface'
                        : done
                          ? 'bg-olive text-surface'
                          : 'border border-line text-muted'
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : `0${s.num}`}
                  </span>
                  <span className="text-xs font-medium leading-tight truncate">
                    {s.title}
                  </span>
                </motion.button>
              </li>
            );
          })}
        </ol>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 border border-rust bg-surface px-4 py-3 text-sm text-rust"
        >
          {error}
        </motion.div>
      )}

      {/* Main Split: Animated Step Panels (Left) + Live Stamped Dispatch Pass (Right) */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {/* STEP 1 */}
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                className="space-y-8"
              >
                <div>
                  <h2 className="font-display text-2xl font-bold uppercase text-ink">
                    01. Recipient Details
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Used for live dispatch notifications and your Haryana studio receipt.
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-xs font-medium text-muted">Full Name</span>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Aarav Sharma"
                        className="mt-1.5 w-full min-h-[44px] border border-line bg-surface px-3.5 text-sm text-ink transition-colors focus:border-ink focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-medium text-muted">Mobile Number (India)</span>
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+91 98120 00000"
                        className="mt-1.5 w-full min-h-[44px] border border-line bg-surface px-3.5 text-sm text-ink transition-colors focus:border-ink focus:outline-none"
                      />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="text-xs font-medium text-muted">Email Address</span>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="aarav@example.com"
                        className="mt-1.5 w-full min-h-[44px] border border-line bg-surface px-3.5 text-sm text-ink transition-colors focus:border-ink focus:outline-none"
                      />
                    </label>
                  </div>
                </div>

                {/* Fulfillment Route Toggle */}
                <div className="border-t border-line pt-8">
                  <h2 className="font-display text-2xl font-bold uppercase text-ink">
                    Fulfillment Route
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => setFulfillmentType('delivery')}
                      className={`flex items-start gap-3.5 border p-4 text-left transition-colors cursor-pointer ${
                        fulfillmentType === 'delivery'
                          ? 'border-ink bg-surface'
                          : 'border-line bg-canvas hover:border-ink/40'
                      }`}
                    >
                      <Truck className="mt-0.5 h-5 w-5 text-rust shrink-0" />
                      <div>
                        <p className="font-medium text-sm text-ink">
                          Home / Hostel Courier
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Haryana same-day runner &amp; tracked pan-India delivery
                        </p>
                      </div>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => setFulfillmentType('pickup')}
                      className={`flex items-start gap-3.5 border p-4 text-left transition-colors cursor-pointer ${
                        fulfillmentType === 'pickup'
                          ? 'border-ink bg-surface'
                          : 'border-line bg-canvas hover:border-ink/40'
                      }`}
                    >
                      <Store className="mt-0.5 h-5 w-5 text-olive shrink-0" />
                      <div>
                        <p className="font-medium text-sm text-ink">
                          Haryana Studio Pickup (Free)
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Collect at Pehowa Main Bazaar or Karnal Sector 12
                        </p>
                      </div>
                    </motion.button>
                  </div>

                  {fulfillmentType === 'delivery' ? (
                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <label className="block sm:col-span-2">
                        <span className="text-xs font-medium text-muted">
                          Street Address / House / Sector
                        </span>
                        <input
                          type="text"
                          value={shippingAddress}
                          onChange={(e) => setShippingAddress(e.target.value)}
                          placeholder="House 14, Sector 13 Urban Estate"
                          className="mt-1.5 w-full min-h-[44px] border border-line bg-surface px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-medium text-muted">City / Town</span>
                        <input
                          type="text"
                          value={shippingCity}
                          onChange={(e) => setShippingCity(e.target.value)}
                          placeholder="Karnal / Pehowa"
                          className="mt-1.5 w-full min-h-[44px] border border-line bg-surface px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
                        />
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <label className="block">
                          <span className="text-xs font-medium text-muted">State</span>
                          <input
                            type="text"
                            value={shippingState}
                            onChange={(e) => setShippingState(e.target.value)}
                            className="mt-1.5 w-full min-h-[44px] border border-line bg-surface px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
                          />
                        </label>
                        <label className="block">
                          <span className="text-xs font-medium text-muted">PIN Code</span>
                          <input
                            type="text"
                            value={shippingPincode}
                            onChange={(e) => setShippingPincode(e.target.value)}
                            placeholder="132001"
                            className="mt-1.5 w-full min-h-[44px] border border-line bg-surface px-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none"
                          />
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 space-y-3">
                      {HARYANA_STORES.map((store) => (
                        <motion.button
                          key={store.name}
                          type="button"
                          whileHover={{ x: 3 }}
                          transition={{ duration: 0.16 }}
                          onClick={() => setPickupStore(store.name)}
                          className={`flex w-full items-start justify-between gap-4 border p-4 text-left transition-colors cursor-pointer ${
                            pickupStore === store.name
                              ? 'border-ink bg-surface'
                              : 'border-line bg-canvas hover:border-ink/40'
                          }`}
                        >
                          <div>
                            <p className="font-medium text-sm text-ink">{store.name}</p>
                            <p className="mt-1 text-xs text-muted">{store.address}</p>
                            <p className="mt-1 font-mono text-[11px] text-olive">
                              {store.eta}
                            </p>
                          </div>
                          <span className="font-mono text-xs text-ink shrink-0">
                            {pickupStore === store.name ? 'Selected' : 'Choose'}
                          </span>
                        </motion.button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end border-t border-line pt-6">
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleNextFromStep1}
                    className="hover-curtain-btn group inline-flex min-h-[48px] items-center gap-2 bg-rust px-7 text-sm font-medium text-surface hover:bg-rust-dark transition-colors cursor-pointer"
                  >
                    <span>Continue to Dispatch &amp; Craft</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                className="space-y-8"
              >
                <div>
                  <h2 className="font-display text-2xl font-bold uppercase text-ink">
                    02. Dispatch Pace
                  </h2>
                  {fulfillmentType === 'pickup' ? (
                    <div className="mt-4 border border-olive bg-surface p-5">
                      <div className="flex items-center gap-2.5 text-sm font-medium text-ink">
                        <MapPin className="h-4 w-4 text-olive" />
                        <span>Express Studio Pickup — {pickupStore}</span>
                      </div>
                      <p className="mt-2 text-xs text-muted">
                        Your order will be steamed, folded, and held at the studio fitting counter
                        within 2 hours of confirmation. Zero shipping fee.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      <motion.button
                        type="button"
                        whileHover={{ y: -2 }}
                        onClick={() => setShippingMethod('standard')}
                        className={`flex w-full items-center justify-between gap-4 border p-4 text-left cursor-pointer ${
                          shippingMethod === 'standard'
                            ? 'border-ink bg-surface'
                            : 'border-line bg-canvas hover:border-ink/40'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">
                            Standard Tracked Courier (3–5 Days Pan-India)
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            Dispatched from our Karnal central hub via BlueDart / Delhivery.
                          </p>
                        </div>
                        <span className="font-mono text-sm font-medium text-ink tabular-nums shrink-0">
                          {subtotal >= 2499 ? 'Free' : formatInr(120)}
                        </span>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileHover={{ y: -2 }}
                        onClick={() => setShippingMethod('haryana-express')}
                        className={`flex w-full items-center justify-between gap-4 border p-4 text-left cursor-pointer ${
                          shippingMethod === 'haryana-express'
                            ? 'border-ink bg-surface'
                            : 'border-line bg-canvas hover:border-ink/40'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">
                            Haryana Same-Day Studio Runner
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            Direct courier across Pehowa, Karnal, Kurukshetra, Kaithal &amp; Ambala.
                          </p>
                        </div>
                        <span className="font-mono text-sm font-medium text-ink tabular-nums shrink-0">
                          {formatInr(149)}
                        </span>
                      </motion.button>
                    </div>
                  )}
                </div>

                {/* Packaging Craft Selection */}
                <div className="border-t border-line pt-8">
                  <h2 className="font-display text-2xl font-bold uppercase text-ink">
                    Garment Presentation
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      onClick={() => setPackagingOption('archival-kraft')}
                      className={`flex flex-col justify-between border p-4 text-left cursor-pointer ${
                        packagingOption === 'archival-kraft'
                          ? 'border-ink bg-surface'
                          : 'border-line bg-canvas hover:border-ink/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Package className="h-5 w-5 text-olive" />
                        <span className="font-mono text-xs text-ink">Complimentary</span>
                      </div>
                      <div className="mt-3">
                        <p className="text-sm font-medium text-ink">
                          Raw Kraft Archival Wrap
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Plastic-free unbleached paper wrap sealed with woven cotton tape.
                        </p>
                      </div>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      onClick={() => setPackagingOption('canvas-tote')}
                      className={`flex flex-col justify-between border p-4 text-left cursor-pointer ${
                        packagingOption === 'canvas-tote'
                          ? 'border-ink bg-surface'
                          : 'border-line bg-canvas hover:border-ink/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Gift className="h-5 w-5 text-rust" />
                        <span className="font-mono text-xs text-ink tabular-nums">
                          +{formatInr(149)}
                        </span>
                      </div>
                      <div className="mt-3">
                        <p className="text-sm font-medium text-ink">
                          340 GSM Canvas Studio Tote
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Reusable heavyweight Urban Collection ecru canvas garment bag.
                        </p>
                      </div>
                    </motion.button>
                  </div>

                  <label className="mt-6 block">
                    <span className="text-xs font-medium text-muted">
                      Optional Tailoring / Gift Note (Printed on Dispatch Card)
                    </span>
                    <textarea
                      rows={2}
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder="e.g., Leave parcel with security or include birthday note..."
                      className="mt-1.5 w-full border border-line bg-surface p-3 text-sm text-ink focus:border-ink focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between border-t border-line pt-6">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex min-h-[44px] items-center gap-2 text-sm text-muted hover:text-ink cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Destination</span>
                  </button>
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleNextFromStep2}
                    className="hover-curtain-btn group inline-flex min-h-[48px] items-center gap-2 bg-rust px-7 text-sm font-medium text-surface hover:bg-rust-dark transition-colors cursor-pointer"
                  >
                    <span>Continue to Payment Vault</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                className="space-y-8"
              >
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-2xl font-bold uppercase text-ink">
                      03. Simulated Payment Vault
                    </h2>
                    <span className="font-mono text-xs text-olive">
                      Test Mode · No real money charged
                    </span>
                  </div>

                  {/* Method Selector with Gliding Ink Background */}
                  <div className="mt-5 grid grid-cols-3 gap-3">
                    {(
                      [
                        ['upi', 'UPI Instant', QrCode],
                        ['card', 'Debit / Credit', CreditCard],
                        ['cod', 'Cash on Delivery', Banknote],
                      ] as const
                    ).map(([id, label, Icon]) => {
                      const active = paymentMethod === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setPaymentMethod(id)}
                          className={`relative flex flex-col items-center gap-2 border p-4 text-center transition-colors cursor-pointer ${
                            active
                              ? 'border-ink text-surface'
                              : 'border-line bg-surface text-ink hover:border-ink/50'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="checkout-pay-method"
                              transition={SPRING_SNAPPY}
                              className="absolute inset-0 bg-ink"
                            />
                          )}
                          <Icon className="relative z-10 h-5 w-5" />
                          <span className="relative z-10 text-xs font-medium whitespace-nowrap">
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Method Body */}
                  <div className="mt-6 border border-line bg-surface p-6">
                    <AnimatePresence mode="wait">
                      {paymentMethod === 'upi' && (
                        <motion.div
                          key="pay-upi"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.18 }}
                          className="grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-center"
                        >
                          <div className="sm:col-span-7 space-y-4">
                            <p className="text-sm font-medium text-ink">
                              Pay with UPI Handle (GPay, PhonePe, Paytm, BHIM)
                            </p>
                            <label className="block">
                              <span className="text-xs text-muted">Enter UPI ID</span>
                              <input
                                type="text"
                                value={upiId}
                                onChange={(e) => setUpiId(e.target.value)}
                                placeholder="yourname@okhdfcbank"
                                className="mt-1.5 w-full min-h-[44px] border border-line bg-canvas px-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none"
                              />
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {['arjun@okicici', 'urban@ybl', 'karnal@paytm'].map(
                                (sample) => (
                                  <button
                                    key={sample}
                                    type="button"
                                    onClick={() => setUpiId(sample)}
                                    className="border border-line px-2.5 py-1 font-mono text-[11px] text-muted hover:border-ink hover:text-ink transition-colors cursor-pointer"
                                  >
                                    Use {sample}
                                  </button>
                                ),
                              )}
                            </div>
                          </div>

                          <div className="sm:col-span-5 flex flex-col items-center border border-line bg-canvas p-4 text-center">
                            <svg
                              viewBox="0 0 100 100"
                              className="h-28 w-28 text-ink"
                              aria-hidden="true"
                            >
                              <rect x="4" y="4" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
                              <rect x="12" y="12" width="10" height="10" fill="currentColor" />
                              <rect x="70" y="4" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
                              <rect x="78" y="12" width="10" height="10" fill="currentColor" />
                              <rect x="4" y="70" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
                              <rect x="12" y="78" width="10" height="10" fill="currentColor" />
                              <rect x="40" y="12" width="8" height="8" fill="currentColor" />
                              <rect x="52" y="20" width="8" height="8" fill="currentColor" />
                              <rect x="40" y="38" width="20" height="20" fill="#8C3B24" />
                              <rect x="12" y="44" width="16" height="8" fill="currentColor" />
                              <rect x="72" y="42" width="16" height="8" fill="currentColor" />
                              <rect x="42" y="70" width="10" height="10" fill="currentColor" />
                              <rect x="64" y="68" width="12" height="12" fill="currentColor" />
                              <rect x="82" y="82" width="10" height="10" fill="currentColor" />
                            </svg>
                            <p className="mt-2 font-mono text-[11px] text-muted">
                              urbancollection@upi · {formatInr(grandTotal)}
                            </p>
                          </div>
                        </motion.div>
                      )}

                      {paymentMethod === 'card' && (
                        <motion.div
                          key="pay-card"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.18 }}
                          className="space-y-6"
                        >
                          {/* Interactive 3D Tilt Espresso Metal Card Preview */}
                          <div style={{ perspective: '900px' }}>
                            <motion.div
                              onMouseMove={handleCardMove}
                              onMouseLeave={() => setCardTilt({ rx: 0, ry: 0 })}
                              animate={{
                                rotateX: cardTilt.rx,
                                rotateY: cardTilt.ry,
                              }}
                              transition={{
                                type: 'spring',
                                stiffness: 260,
                                damping: 22,
                              }}
                              className="mx-auto max-w-sm bg-[#231D19] p-6 text-[#F5EFE7] shadow-lg select-none"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-display text-lg uppercase tracking-wider text-[#E0C8AE]">
                                  Urban Pay Vault
                                </span>
                                <span className="font-mono text-[10px] uppercase tracking-widest text-[#B7A695]">
                                  Simulated
                                </span>
                              </div>
                              <p className="mt-7 font-mono text-lg tracking-[0.18em] tabular-nums">
                                {formatCardDisplay(cardNumber)}
                              </p>
                              <div className="mt-6 flex items-end justify-between text-xs">
                                <div>
                                  <p className="font-mono text-[10px] uppercase text-[#B7A695]">
                                    Cardholder
                                  </p>
                                  <p className="mt-0.5 uppercase tracking-wide">
                                    {cardName || customerName || 'YOUR NAME'}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="font-mono text-[10px] uppercase text-[#B7A695]">
                                    Valid Thru
                                  </p>
                                  <p className="mt-0.5 font-mono tabular-nums">
                                    {cardExpiry || 'MM/YY'}
                                  </p>
                                </div>
                              </div>
                            </motion.div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className="block sm:col-span-2">
                              <span className="text-xs text-muted">Card Number (Simulated)</span>
                              <input
                                type="text"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(e.target.value)}
                                placeholder="4532 8810 2944 0019"
                                className="mt-1.5 w-full min-h-[44px] border border-line bg-canvas px-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none"
                              />
                            </label>
                            <label className="block sm:col-span-2">
                              <span className="text-xs text-muted">Name on Card</span>
                              <input
                                type="text"
                                value={cardName}
                                onChange={(e) => setCardName(e.target.value)}
                                placeholder="Aarav Sharma"
                                className="mt-1.5 w-full min-h-[44px] border border-line bg-canvas px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
                              />
                            </label>
                            <label className="block">
                              <span className="text-xs text-muted">Expiry (MM/YY)</span>
                              <input
                                type="text"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value)}
                                placeholder="08/29"
                                className="mt-1.5 w-full min-h-[44px] border border-line bg-canvas px-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none"
                              />
                            </label>
                            <label className="block">
                              <span className="text-xs text-muted">CVV</span>
                              <input
                                type="password"
                                maxLength={4}
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value)}
                                placeholder="•••"
                                className="mt-1.5 w-full min-h-[44px] border border-line bg-canvas px-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none"
                              />
                            </label>
                          </div>
                        </motion.div>
                      )}

                      {paymentMethod === 'cod' && (
                        <motion.div
                          key="pay-cod"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.18 }}
                          className="space-y-3"
                        >
                          <p className="text-sm font-medium text-ink">
                            Pay in Cash or UPI on Delivery / Studio Counter
                          </p>
                          <p className="text-sm text-muted">
                            Total payable on arrival:{' '}
                            <strong className="font-mono text-ink tabular-nums">
                              {formatInr(grandTotal)}
                            </strong>
                            . Our courier runner will confirm your order on{' '}
                            <span className="font-mono text-ink">{customerPhone}</span>{' '}
                            prior to dispatch.
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-line pt-6">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex min-h-[44px] items-center gap-2 text-sm text-muted hover:text-ink cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Dispatch</span>
                  </button>
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAuthorizeOrder}
                    className="hover-curtain-btn inline-flex min-h-[48px] items-center gap-2.5 bg-rust px-7 text-sm font-medium text-surface hover:bg-rust-dark transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>
                      Authorize &amp; Place Order · {formatInr(grandTotal)}
                    </span>
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* STEP 4: STAMPED DISPATCH PASS */}
            {step === 4 && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                className="border border-line bg-surface p-6 sm:p-10"
              >
                {!displayOrder ? (
                  <div className="py-10 text-center space-y-6">
                    <p className="font-display text-3xl font-bold uppercase text-ink">
                      Stamping Your Dispatch Order
                    </p>
                    <div className="mx-auto max-w-sm space-y-3 text-left font-mono text-xs">
                      {[
                        'Checking inventory across Karnal & Pehowa hubs',
                        'Running simulated payment authorization',
                        'Recording order ledger in PostgreSQL database',
                      ].map((label, idx) => {
                        const active = authorizingStage >= idx + 1;
                        return (
                          <motion.div
                            key={label}
                            initial={{ opacity: 0.4, x: -6 }}
                            animate={{
                              opacity: active ? 1 : 0.45,
                              x: active ? 0 : -4,
                            }}
                            className={`flex items-center gap-3 border px-3.5 py-2.5 ${
                              active
                                ? 'border-olive text-ink bg-canvas'
                                : 'border-line text-muted'
                            }`}
                          >
                            <Check
                              className={`h-4 w-4 ${
                                active ? 'text-olive' : 'text-line'
                              }`}
                            />
                            <span>{label}</span>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
                      <div>
                        <p className="font-mono text-xs uppercase tracking-wider text-olive">
                          Order Confirmed · Preparing Dispatch
                        </p>
                        <h2 className="mt-1 font-display text-4xl font-bold uppercase text-ink">
                          Thank You, {displayOrder.customerName}
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                          Order{' '}
                          <span className="font-mono text-ink">
                            {displayOrder.orderNumber}
                          </span>{' '}
                          recorded on {formatOrderDate(displayOrder.createdAt)}.
                        </p>
                      </div>
                      {/* Tactile Verified Ink Stamp Impact */}
                      <motion.div
                        initial={{ scale: 1.65, opacity: 0, rotate: -14 }}
                        animate={{ scale: 1, opacity: 1, rotate: -3 }}
                        transition={{
                          type: 'spring',
                          stiffness: 340,
                          damping: 20,
                        }}
                        className="border-2 border-olive px-4 py-2 text-center font-mono text-xs uppercase tracking-widest text-olive"
                      >
                        Verified
                        <br />
                        {displayOrder.paymentRef}
                      </motion.div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 text-sm sm:grid-cols-2">
                      <div>
                        <p className="font-mono text-[11px] uppercase text-muted">
                          {displayOrder.fulfillmentType === 'pickup'
                            ? 'Studio Pickup Hub'
                            : 'Delivery Destination'}
                        </p>
                        <p className="mt-1 text-ink">
                          {displayOrder.fulfillmentType === 'pickup'
                            ? displayOrder.pickupStore
                            : `${displayOrder.shippingAddress}, ${displayOrder.shippingCity}, ${displayOrder.shippingState} ${displayOrder.shippingPincode}`}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[11px] uppercase text-muted">
                          Payment &amp; Craft
                        </p>
                        <p className="mt-1 text-ink">
                          {displayOrder.paymentMethod.toUpperCase()} ·{' '}
                          {displayOrder.packagingOption === 'canvas-tote'
                            ? '340 GSM Canvas Studio Tote'
                            : 'Raw Kraft Archival Wrap'}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-line pt-5">
                      <p className="font-mono text-[11px] uppercase text-muted mb-3">
                        Confirmed Garments
                      </p>
                      <ul className="divide-y divide-line">
                        {displayOrder.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-4 py-3 text-sm"
                          >
                            <div>
                              <p className="font-medium text-ink">
                                {item.productName} × {item.quantity}
                              </p>
                              <p className="text-xs text-muted">
                                {item.variantName} · Size {item.size}
                              </p>
                            </div>
                            <span className="font-mono tabular-nums text-ink">
                              {formatInr(item.unitPriceInr * item.quantity)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 flex items-center justify-between border-t border-ink pt-4 font-mono text-base font-medium text-ink tabular-nums">
                        <span>Total Paid / Authorized</span>
                        <span>{formatInr(displayOrder.totalInr)}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex min-h-[44px] items-center gap-2 border border-ink px-5 text-sm text-ink hover:bg-ink hover:text-surface transition-colors cursor-pointer"
                      >
                        <Printer className="h-4 w-4" />
                        <span>Print Dispatch Receipt</span>
                      </button>
                      <button
                        type="button"
                        onClick={onViewAccount}
                        className="hover-curtain-btn inline-flex min-h-[44px] items-center gap-2 bg-ink px-5 text-sm text-surface hover:bg-rust transition-colors cursor-pointer"
                      >
                        <span>Track in Account</span>
                      </button>
                      <button
                        type="button"
                        onClick={onBackToShop}
                        className="inline-flex min-h-[44px] items-center px-4 text-sm text-muted hover:text-ink cursor-pointer"
                      >
                        Continue Shopping
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT COLUMN: Live Tactile Dispatch Boarding Pass */}
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-24 border border-ink bg-surface">
            <div className="flex items-center justify-between bg-ink px-6 py-4 text-surface">
              <div>
                <p className="font-display text-xl font-bold uppercase tracking-wider">
                  Urban Dispatch Pass
                </p>
                <p className="font-mono text-[11px] text-[#CFC5B8]">
                  PEHOWA / KARNAL ATELIER MANIFEST
                </p>
              </div>
              <motion.span
                key={displayOrder ? displayOrder.orderNumber : step}
                initial={{ opacity: 0.4, y: -3 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-mono text-xs text-[#E3CBB2]"
              >
                {displayOrder ? displayOrder.orderNumber : `STEP 0${step}/04`}
              </motion.span>
            </div>

            <div className="grid grid-cols-2 divide-x divide-line border-b border-line bg-canvas/60 text-xs">
              <div className="p-4">
                <p className="font-mono text-[10px] uppercase text-muted">Origin Hub</p>
                <p className="mt-1 font-display text-lg uppercase text-ink">
                  Karnal, HR
                </p>
              </div>
              <div className="p-4">
                <p className="font-mono text-[10px] uppercase text-muted">Destination</p>
                <p className="mt-1 font-display text-lg uppercase text-ink truncate">
                  {fulfillmentType === 'pickup'
                    ? pickupStore.split(' ')[0] + ' Studio'
                    : shippingCity || 'Pending'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 divide-x divide-line border-b border-line text-center font-mono text-[11px]">
              <div className="p-3">
                <p className="text-muted">Recipient</p>
                <p className="mt-0.5 text-ink truncate">
                  {customerName || '—'}
                </p>
              </div>
              <div className="p-3">
                <p className="text-muted">Packaging</p>
                <p className="mt-0.5 text-ink">
                  {packagingOption === 'canvas-tote' ? 'Canvas Tote' : 'Kraft Wrap'}
                </p>
              </div>
              <div className="p-3">
                <p className="text-muted">Payment</p>
                <p className="mt-0.5 text-ink uppercase">
                  {step >= 3 ? paymentMethod : 'Pending'}
                </p>
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto px-6 py-4 divide-y divide-line">
              {(displayOrder ? displayOrder.items : items).map((entry, idx) => {
                const isOrderItem = 'unitPriceInr' in entry;
                const price = isOrderItem ? entry.unitPriceInr : entry.priceInr;
                const name = isOrderItem ? entry.productName : entry.name;
                const filter = isOrderItem ? 'none' : entry.variantFilter;
                return (
                  <div key={idx} className="flex items-center gap-3.5 py-3">
                    <div className="w-12 shrink-0">
                      <StudioImage
                        src={entry.imageUrl}
                        alt={name}
                        filter={filter}
                        aspectClass="aspect-[3/4]"
                        zoomOnHover={false}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink truncate">
                        {name}
                      </p>
                      <p className="text-xs text-muted">
                        {entry.variantName} · Size {entry.size} · Qty {entry.quantity}
                      </p>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-ink shrink-0">
                      {formatInr(price * entry.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-line bg-canvas/50 px-6 py-5 space-y-2 text-sm">
              <div className="flex justify-between text-muted">
                <span>Garments Subtotal</span>
                <span className="font-mono tabular-nums text-ink">
                  {formatInr(displayOrder ? displayOrder.subtotalInr : subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Dispatch Courier</span>
                <span className="font-mono tabular-nums text-ink">
                  {(displayOrder ? displayOrder.shippingInr : shippingFee) === 0
                    ? 'Complimentary'
                    : formatInr(
                        displayOrder ? displayOrder.shippingInr : shippingFee,
                      )}
                </span>
              </div>
              {(displayOrder ? displayOrder.packagingInr : packagingFee) > 0 && (
                <div className="flex justify-between text-muted">
                  <span>340 GSM Canvas Tote</span>
                  <span className="font-mono tabular-nums text-ink">
                    {formatInr(
                      displayOrder ? displayOrder.packagingInr : packagingFee,
                    )}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-ink pt-3 font-mono text-base font-medium text-ink tabular-nums">
                <span>Total (INR)</span>
                <span>
                  {formatInr(displayOrder ? displayOrder.totalInr : grandTotal)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
