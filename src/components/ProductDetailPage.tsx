import { useEffect, useState, type MouseEvent } from 'react';
import {
  ArrowLeft,
  Check,
  MapPin,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  X,
  ZoomIn,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Product } from '../types/store.ts';
import { formatInr } from '../lib/format.ts';
import { StudioImage } from './StudioImage.tsx';
import {
  EASE_EDITORIAL,
  HoverFlowSurface,
  SPRING_SNAPPY,
} from './MotionPrimitives.tsx';

interface ProductDetailPageProps {
  product: Product;
  initialVariantIndex?: number;
  relatedProducts: Product[];
  onBack: () => void;
  onSelectProduct: (slug: string) => void;
  onAddToBag: (payload: {
    product: Product;
    variantIndex: number;
    size: string;
    quantity: number;
  }) => void;
}

export function ProductDetailPage({
  product,
  initialVariantIndex = 0,
  relatedProducts,
  onBack,
  onSelectProduct,
  onAddToBag,
}: ProductDetailPageProps) {
  const [variantIndex, setVariantIndex] = useState(initialVariantIndex);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes[Math.min(2, product.sizes.length - 1)] ?? 'M',
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'care' | 'stores'>(
    'specs',
  );
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  // Interactive Fabric Weave Loupe Pan-Zoom on hover
  const [loupe, setLoupe] = useState({ active: false, x: 50, y: 50 });

  useEffect(() => {
    setVariantIndex(
      initialVariantIndex < product.variants.length ? initialVariantIndex : 0,
    );
    setSelectedSize(product.sizes[Math.min(2, product.sizes.length - 1)] ?? 'M');
    setQuantity(1);
    setJustAdded(false);
  }, [product, initialVariantIndex]);

  const activeVariant = product.variants[variantIndex] ?? {
    name: 'Studio Finish',
    hex: '#8C3B24',
    filter: product.baseFilter,
    stock: product.stockCount,
  };

  const handleAdd = () => {
    onAddToBag({
      product,
      variantIndex,
      size: selectedSize,
      quantity,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  const handleImageMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setLoupe({ active: true, x, y });
  };

  const isBottom = product.category === 'Cargos' || product.category === 'Denim';

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
      {/* Breadcrumb Back Navigation */}
      <div className="mb-8 flex items-center justify-between border-b border-line pb-4">
        <motion.button
          type="button"
          whileHover={{ x: -3 }}
          transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
          onClick={onBack}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm text-muted hover:text-ink transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Collection</span>
        </motion.button>
        <p className="font-mono text-xs text-muted">
          {product.category} / {product.sku}
        </p>
      </div>

      {/* Main Contiguous Purchase Module Layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Sticky Studio Plate with Interactive Fabric Pan-Zoom Flow */}
        <div className="lg:col-span-7">
          <div className="lg:sticky lg:top-24">
            <div
              onMouseMove={handleImageMove}
              onMouseLeave={() => setLoupe((l) => ({ ...l, active: false }))}
              className="group relative overflow-hidden bg-studio aspect-[3/4] cursor-crosshair"
            >
              <motion.img
                key={`${product.id}-${activeVariant.name}`}
                initial={{ opacity: 0.6, scale: 1.02 }}
                animate={{ opacity: 1, scale: loupe.active ? 1.55 : 1 }}
                transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
                src={product.imageUrl}
                alt={`${product.name} in ${activeVariant.name}`}
                referrerPolicy="no-referrer"
                style={{
                  transformOrigin: `${loupe.x}% ${loupe.y}%`,
                  filter:
                    activeVariant.filter && activeVariant.filter !== 'none'
                      ? activeVariant.filter
                      : undefined,
                }}
                className="h-full w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 bg-canvas/90 px-3 py-1.5 font-mono text-[11px] text-ink transition-opacity duration-200 group-hover:opacity-0">
                <ZoomIn className="h-3.5 w-3.5 text-rust" />
                <span>Hover to inspect fabric weave</span>
              </div>
            </div>

            {/* Studio Technical Strip below image */}
            <div className="mt-4 grid grid-cols-3 border border-line bg-surface divide-x divide-line">
              <div className="p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  Weight
                </p>
                <p className="mt-1 font-display text-lg uppercase text-ink">
                  {product.gsm}
                </p>
              </div>
              <div className="p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  Silhouette
                </p>
                <p className="mt-1 font-display text-lg uppercase text-ink">
                  {product.fit}
                </p>
              </div>
              <div className="p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  Colorway
                </p>
                <motion.p
                  key={activeVariant.name}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-1 font-display text-lg uppercase text-ink"
                >
                  {activeVariant.name}
                </motion.p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Contiguous Sticky Purchase Column */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
          className="lg:col-span-5"
        >
          <div className="lg:sticky lg:top-24">
            <p className="text-xs text-muted">
              {product.category} · {product.audience} ·{' '}
              {product.stockCount > 0 ? 'In Stock' : 'Sold Out'}
            </p>

            <h1 className="mt-2 font-display text-4xl font-bold uppercase leading-[0.98] text-ink sm:text-5xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3 font-mono tabular-nums">
              <span className="text-2xl font-medium text-ink">
                {formatInr(product.priceInr)}
              </span>
              {product.compareAtInr && (
                <span className="text-sm text-muted line-through">
                  {formatInr(product.compareAtInr)}
                </span>
              )}
              <span className="text-xs text-muted">Inclusive of all taxes</span>
            </div>

            <p className="mt-6 text-base leading-relaxed text-ink/85">
              {product.description}
            </p>

            {/* Color Variant Swatches with Spring Feedback */}
            <div className="mt-8 border-t border-line pt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Colorway</span>
                <span className="font-medium text-ink">{activeVariant.name}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {product.variants.map((variant, idx) => {
                  const selected = idx === variantIndex;
                  return (
                    <motion.button
                      key={variant.name}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => setVariantIndex(idx)}
                      className={`relative flex min-h-[42px] items-center gap-2.5 border px-3 py-1.5 text-sm transition-colors cursor-pointer ${
                        selected
                          ? 'border-ink bg-surface font-medium text-ink'
                          : 'border-line bg-transparent text-muted hover:border-ink/50 hover:text-ink'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: variant.hex }}
                      />
                      <span className="whitespace-nowrap">{variant.name}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector with Gliding Ink Highlight */}
            <div className="mt-6 border-t border-line pt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">
                  {isBottom ? 'Waist Size (Inches)' : 'Select Size'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide(true)}
                  className="hover-flow-link inline-flex items-center gap-1.5 text-xs font-medium text-rust cursor-pointer"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  <span>Fit &amp; Size Guide</span>
                </button>
              </div>
              <div className="mt-3 grid grid-cols-6 gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`relative min-h-[44px] border font-mono text-sm transition-colors cursor-pointer ${
                        active
                          ? 'border-ink text-surface'
                          : 'border-line bg-surface text-ink hover:border-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="pdp-size-highlight"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 bg-ink"
                        />
                      )}
                      <span className="relative z-10">{size}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Primary Purchase CTA */}
            <div className="mt-8 flex items-stretch gap-3">
              <div className="inline-flex items-center border border-line bg-surface">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-12 w-11 items-center justify-center text-ink hover:bg-studio transition-colors cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-mono text-sm tabular-nums text-ink">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(8, q + 1))}
                  className="flex h-12 w-11 items-center justify-center text-ink hover:bg-studio transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
                disabled={product.stockCount <= 0}
                onClick={handleAdd}
                className="hover-curtain-btn flex flex-1 min-h-[48px] items-center justify-center gap-2 bg-rust px-6 text-sm font-medium text-surface transition-colors duration-150 hover:bg-rust-dark disabled:opacity-50 cursor-pointer"
              >
                <AnimatePresence mode="wait">
                  {justAdded ? (
                    <motion.span
                      key="added"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="inline-flex items-center gap-2"
                    >
                      <Check className="h-4 w-4" />
                      <span>Added to Bag</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="add"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                    >
                      Add to Bag · {formatInr(product.priceInr * quantity)}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>

            {/* Dispatch Assurance Notes */}
            <div className="mt-5 flex flex-col gap-2 text-xs text-muted">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-olive shrink-0" />
                <span>
                  Available for same-day pickup at Pehowa Main Bazaar &amp; Karnal Sector 12
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-olive shrink-0" />
                <span>
                  Free pan-India courier on orders above ₹2,499 · Cash on Delivery eligible
                </span>
              </div>
            </div>

            {/* Editorial Detail Tabs with Sliding Underline */}
            <div className="mt-8 border-t border-line pt-6">
              <div className="flex items-center gap-6 border-b border-line">
                {(
                  [
                    ['specs', 'Fabric & Cut'],
                    ['care', 'Garment Care'],
                    ['stores', 'Haryana Studios'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`relative pb-3 text-sm transition-colors cursor-pointer ${
                      activeTab === key
                        ? 'font-medium text-ink'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {label}
                    {activeTab === key && (
                      <motion.span
                        layoutId="pdp-tab-line"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-rust"
                      />
                    )}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                  className="pt-4 text-sm leading-relaxed text-muted"
                >
                  {activeTab === 'specs' && (
                    <ul className="space-y-2">
                      <li>
                        <strong className="text-ink font-medium">Fabric:</strong>{' '}
                        {product.fabric}
                      </li>
                      <li>
                        <strong className="text-ink font-medium">Density:</strong>{' '}
                        {product.gsm} pre-shrunk finish
                      </li>
                      <li>
                        <strong className="text-ink font-medium">Block:</strong>{' '}
                        {product.fit} — designed for {product.audience}
                      </li>
                    </ul>
                  )}
                  {activeTab === 'care' && (
                    <p>
                      Machine wash cold inside-out with mild detergent. Reshape while damp
                      and dry flat in shade to preserve natural pigment depth and heavy rib
                      tension. Do not bleach or tumble dry.
                    </p>
                  )}
                  {activeTab === 'stores' && (
                    <div className="space-y-2">
                      <p>
                        <strong className="text-ink font-medium">Pehowa Studio:</strong>{' '}
                        Kurukshetra Road, Main Bazaar — Ready within 2 hours.
                      </p>
                      <p>
                        <strong className="text-ink font-medium">Karnal Flagship:</strong>{' '}
                        SCO 42, Sector 12 Market — Complimentary hem alteration included.
                      </p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Complete the Fit Row */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-line pt-14">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-3xl font-bold uppercase text-ink">
              Complete the Fit
            </h2>
            <button
              type="button"
              onClick={onBack}
              className="hover-flow-link text-sm text-rust cursor-pointer"
            >
              Browse all 24 pieces
            </button>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.slice(0, 4).map((item) => (
              <HoverFlowSurface key={item.id} className="group">
                <button
                  type="button"
                  onClick={() => onSelectProduct(item.slug)}
                  className="block w-full text-left cursor-pointer"
                >
                  <StudioImage
                    src={item.imageUrl}
                    alt={item.name}
                    filter={item.baseFilter}
                    aspectClass="aspect-[3/4]"
                  />
                  <p className="mt-3 text-xs text-muted">
                    {item.category} · {item.gsm}
                  </p>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold uppercase text-ink group-hover:text-rust truncate transition-colors">
                      {item.name}
                    </h3>
                    <span className="font-mono text-sm tabular-nums text-ink shrink-0">
                      {formatInr(item.priceInr)}
                    </span>
                  </div>
                </button>
              </HoverFlowSurface>
            ))}
          </div>
        </section>
      )}

      {/* Animated Fit & Size Guide Modal */}
      <AnimatePresence>
        {showSizeGuide && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Urban Collection Fit & Size Guide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setShowSizeGuide(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg border border-line bg-surface p-6 sm:p-8"
            >
              <div className="flex items-center justify-between border-b border-line pb-4">
                <h3 className="font-display text-2xl font-bold uppercase text-ink">
                  Studio Fit Guide
                </h3>
                <button
                  type="button"
                  aria-label="Close size guide"
                  onClick={() => setShowSizeGuide(false)}
                  className="flex h-9 w-9 items-center justify-center text-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-4 text-sm text-muted">
                Measurements in inches. Our boxy silhouettes feature a relaxed shoulder drop;
                size down one size if you prefer a closer tailored fit.
              </p>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left font-mono text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-line text-muted">
                      <th className="py-2 pr-4">Size</th>
                      <th className="py-2 pr-4">{isBottom ? 'Waist' : 'Chest'}</th>
                      <th className="py-2 pr-4">{isBottom ? 'Inseam' : 'Length'}</th>
                      <th className="py-2">{isBottom ? 'Leg Opening' : 'Shoulder'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line text-ink">
                    {isBottom ? (
                      <>
                        <tr><td className="py-2.5 pr-4">28</td><td className="py-2.5 pr-4">29.0"</td><td className="py-2.5 pr-4">30.5"</td><td className="py-2.5">8.5"</td></tr>
                        <tr><td className="py-2.5 pr-4">30</td><td className="py-2.5 pr-4">31.0"</td><td className="py-2.5 pr-4">31.0"</td><td className="py-2.5">8.8"</td></tr>
                        <tr><td className="py-2.5 pr-4">32</td><td className="py-2.5 pr-4">33.0"</td><td className="py-2.5 pr-4">31.5"</td><td className="py-2.5">9.0"</td></tr>
                        <tr><td className="py-2.5 pr-4">34</td><td className="py-2.5 pr-4">35.0"</td><td className="py-2.5 pr-4">32.0"</td><td className="py-2.5">9.3"</td></tr>
                        <tr><td className="py-2.5 pr-4">36</td><td className="py-2.5 pr-4">37.0"</td><td className="py-2.5 pr-4">32.0"</td><td className="py-2.5">9.5"</td></tr>
                      </>
                    ) : (
                      <>
                        <tr><td className="py-2.5 pr-4">XS</td><td className="py-2.5 pr-4">40"</td><td className="py-2.5 pr-4">26.5"</td><td className="py-2.5">19.5"</td></tr>
                        <tr><td className="py-2.5 pr-4">S</td><td className="py-2.5 pr-4">42"</td><td className="py-2.5 pr-4">27.5"</td><td className="py-2.5">20.5"</td></tr>
                        <tr><td className="py-2.5 pr-4">M</td><td className="py-2.5 pr-4">44"</td><td className="py-2.5 pr-4">28.5"</td><td className="py-2.5">21.5"</td></tr>
                        <tr><td className="py-2.5 pr-4">L</td><td className="py-2.5 pr-4">46"</td><td className="py-2.5 pr-4">29.5"</td><td className="py-2.5">22.5"</td></tr>
                        <tr><td className="py-2.5 pr-4">XL</td><td className="py-2.5 pr-4">48"</td><td className="py-2.5 pr-4">30.5"</td><td className="py-2.5">23.5"</td></tr>
                        <tr><td className="py-2.5 pr-4">XXL</td><td className="py-2.5 pr-4">50"</td><td className="py-2.5 pr-4">31.0"</td><td className="py-2.5">24.5"</td></tr>
                      </>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
