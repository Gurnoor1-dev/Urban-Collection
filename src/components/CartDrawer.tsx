import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { CartItem } from '../types/store.ts';
import { formatInr } from '../lib/format.ts';
import { StudioImage } from './StudioImage.tsx';
import { EASE_EDITORIAL, SPRING_SNAPPY } from './MotionPrimitives.tsx';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
}

const FREE_SHIPPING_THRESHOLD = 2499;

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.priceInr * item.quantity,
    0,
  );
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal,
  );
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
          className="fixed inset-0 z-50 flex justify-end"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
          />

          {/* Slide-Over Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-line bg-canvas shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-ink">
                  Your Bag
                </h2>
                <p className="font-mono text-xs text-muted tabular-nums">
                  {totalCount} {totalCount === 1 ? 'garment' : 'garments'} saved locally
                </p>
              </div>
              <motion.button
                type="button"
                whileHover={{ rotate: 90 }}
                transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                aria-label="Close bag"
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center border border-line bg-surface text-ink hover:border-ink transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            {/* Free Shipping Meter */}
            <div className="border-b border-line bg-surface px-6 py-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink">
                  {remainingForFreeShipping === 0
                    ? 'Complimentary pan-India courier unlocked'
                    : `Add ${formatInr(remainingForFreeShipping)} more for free courier`}
                </span>
                <span className="font-mono text-muted tabular-nums">
                  {Math.round(progressPct)}%
                </span>
              </div>
              <div className="mt-2 h-1 w-full overflow-hidden bg-line">
                <motion.div
                  initial={false}
                  animate={{ scaleX: progressPct / 100 }}
                  transition={SPRING_SNAPPY}
                  className="h-full bg-olive origin-left"
                />
              </div>
            </div>

            {/* Cart Items with Smooth Enter/Exit Layout Collapse */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex h-full flex-col items-center justify-center py-12 text-center"
                >
                  <ShoppingBag className="h-9 w-9 stroke-[1.25] text-muted" />
                  <p className="mt-4 font-display text-2xl uppercase text-ink">
                    Your Bag is Empty
                  </p>
                  <p className="mt-2 max-w-[28ch] text-sm text-muted">
                    Explore our 24-piece studio archive from Pehowa and Karnal.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="hover-curtain-btn mt-6 bg-ink px-5 py-2.5 text-sm text-surface hover:bg-rust transition-colors cursor-pointer"
                  >
                    Continue Browsing
                  </button>
                </motion.div>
              ) : (
                <ul className="divide-y divide-line">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={item.key}
                        layout
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                        className="flex gap-4 py-5"
                      >
                        <div className="w-20 shrink-0">
                          <StudioImage
                            src={item.imageUrl}
                            alt={item.name}
                            filter={item.variantFilter}
                            aspectClass="aspect-[3/4]"
                            zoomOnHover={false}
                          />
                        </div>

                        <div className="flex flex-1 flex-col min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-display text-lg font-semibold uppercase leading-tight text-ink truncate">
                                {item.name}
                              </p>
                              <div className="mt-1 flex items-center gap-2 text-xs text-muted">
                                <span
                                  className="inline-block h-2.5 w-2.5 rounded-full border border-black/20 shrink-0"
                                  style={{ backgroundColor: item.variantHex }}
                                />
                                <span className="truncate">{item.variantName}</span>
                                <span>·</span>
                                <span className="font-mono">Size {item.size}</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => onRemoveItem(item.key)}
                              className="p-1 text-muted hover:text-rust transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="inline-flex items-center border border-line bg-surface">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => onUpdateQty(item.key, -1)}
                                className="flex h-8 w-8 items-center justify-center text-ink hover:bg-studio transition-colors cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-7 text-center font-mono text-xs tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => onUpdateQty(item.key, 1)}
                                className="flex h-8 w-8 items-center justify-center text-ink hover:bg-studio transition-colors cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="font-mono text-sm font-medium text-ink tabular-nums">
                              {formatInr(item.priceInr * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Footer Totals & Checkout CTA */}
            {items.length > 0 && (
              <div className="border-t border-line bg-surface px-6 py-5">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between text-muted">
                    <span>Subtotal</span>
                    <span className="font-mono text-ink tabular-nums">
                      {formatInr(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-muted">
                    <span>Estimated Courier</span>
                    <span className="font-mono text-ink tabular-nums">
                      {subtotal >= FREE_SHIPPING_THRESHOLD ? 'Complimentary' : formatInr(120)}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-xs text-muted">
                  Free pickup at Pehowa &amp; Karnal studios selected at checkout.
                </p>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onCheckout}
                  className="hover-curtain-btn group mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 bg-rust px-6 text-sm font-medium text-surface transition-colors hover:bg-rust-dark cursor-pointer"
                >
                  <span>Proceed to Four-Step Checkout</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </motion.button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
