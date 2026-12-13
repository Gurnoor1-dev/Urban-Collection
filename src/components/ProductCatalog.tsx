import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, SlidersHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Product } from '../types/store.ts';
import { formatInr } from '../lib/format.ts';
import { StudioImage } from './StudioImage.tsx';
import {
  EASE_EDITORIAL,
  EditorialReveal,
  HoverFlowSurface,
  SPRING_SNAPPY,
} from './MotionPrimitives.tsx';

interface ProductCatalogProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  onSelectProduct: (slug: string, initialVariantIndex?: number) => void;
  onQuickAdd: (product: Product, variantIndex: number) => void;
}

const CATEGORIES = [
  'All',
  'Tees',
  'Overshirts',
  'Hoodies',
  'Cargos',
  'Denim',
  'Shirts & Knits',
] as const;

const AUDIENCES = ['All', 'Teens', 'Men'] as const;

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';

export function ProductCatalog({
  products,
  loading,
  error,
  onSelectProduct,
  onQuickAdd,
}: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedAudience, setSelectedAudience] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [activeSwatches, setActiveSwatches] = useState<Record<number, number>>(
    {},
  );

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) {
        return false;
      }
      if (selectedAudience !== 'All') {
        if (selectedAudience === 'Teens' && p.audience === 'Men') return false;
        if (selectedAudience === 'Men' && p.audience === 'Teens') return false;
      }
      if (query) {
        const hay = `${p.name} ${p.category} ${p.fabric} ${p.fit} ${p.sku}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceInr - b.priceInr;
      if (sortBy === 'price-desc') return b.priceInr - a.priceInr;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.id - b.id;
    });
  }, [products, selectedCategory, selectedAudience, searchQuery, sortBy]);

  return (
    <section
      id="catalog"
      className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 lg:px-12 lg:py-24"
    >
      {/* Section Header */}
      <EditorialReveal className="flex flex-col gap-4 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm text-muted">
            Studio Archive · Complete Drop 04 Collection
          </p>
          <h2 className="mt-2 font-display text-4xl font-bold uppercase tracking-tight text-ink sm:text-5xl">
            The Collection
          </h2>
        </div>
        <motion.p
          key={filtered.length}
          initial={{ opacity: 0.4, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="font-mono text-xs text-muted tabular-nums"
        >
          Showing {filtered.length} of {products.length} studio garments
        </motion.p>
      </EditorialReveal>

      {/* Filter & Search Toolbar with Fluid layoutId Indicators */}
      <div className="mt-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Filter products by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`relative min-h-[40px] px-3.5 py-2 text-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust ${
                  active
                    ? 'text-surface font-medium'
                    : 'bg-surface text-muted border border-line hover:text-ink hover:border-ink/40'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="catalog-category-bg"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 bg-ink"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        {/* Audience, Search, and Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex border border-line bg-surface p-0.5">
            {AUDIENCES.map((aud) => {
              const active = selectedAudience === aud;
              return (
                <button
                  key={aud}
                  type="button"
                  onClick={() => setSelectedAudience(aud)}
                  className={`relative min-h-[36px] px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-surface' : 'text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-audience-bg"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 bg-rust"
                    />
                  )}
                  <span className="relative z-10">{aud}</span>
                </button>
              );
            })}
          </div>

          <label className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fabrics, silhouettes..."
              aria-label="Search garments"
              className="min-h-[40px] w-52 border border-line bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-ink focus:outline-none sm:w-60"
            />
          </label>

          <label className="inline-flex items-center gap-2 border border-line bg-surface px-3 min-h-[40px]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-muted" />
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-transparent text-sm text-ink focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Alphabetical</option>
            </select>
          </label>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="mt-10 border border-rust/40 bg-surface p-6 text-sm text-rust">
          {error}
        </div>
      )}

      {/* Loading Skeleton Grid */}
      {loading && (
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="animate-pulse">
              <div className="aspect-[3/4] w-full bg-studio" />
              <div className="mt-3 h-3 w-28 bg-studio" />
              <div className="mt-2 h-5 w-48 bg-studio" />
            </div>
          ))}
        </div>
      )}

      {/* Empty Filter State */}
      {!loading && !error && filtered.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 border border-line bg-surface p-12 text-center"
        >
          <p className="font-display text-2xl uppercase text-ink">
            No garments match your current filter
          </p>
          <p className="mt-2 text-sm text-muted">
            Try clearing your search or switching back to the full 24-piece studio drop.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSelectedAudience('All');
              setSearchQuery('');
            }}
            className="mt-6 bg-ink px-5 py-2.5 text-sm text-surface hover:bg-rust transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </motion.div>
      )}

      {/* 24-Piece Consistent Studio Grid with Fluid Layout Reflow & Hover Flows */}
      {!loading && filtered.length > 0 && (
        <motion.div
          layout
          className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((product) => {
              const swatchIndex = activeSwatches[product.id] ?? 0;
              const currentVariant = product.variants[swatchIndex];
              const activeFilter = currentVariant?.filter ?? product.baseFilter;

              return (
                <motion.article
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                  className="group flex flex-col"
                >
                  <HoverFlowSurface className="relative overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.slug, swatchIndex)}
                      className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
                    >
                      <StudioImage
                        src={product.imageUrl}
                        alt={`${product.name} in ${currentVariant?.name ?? 'studio finish'}`}
                        filter={activeFilter}
                        aspectClass="aspect-[3/4]"
                      />
                    </button>

                    {/* Top-right Editorial Fit Peek on Hover */}
                    <div className="pointer-events-none absolute right-3 top-3 z-20 flex items-center gap-1 bg-canvas/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-ink opacity-0 -translate-y-1.5 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:translate-y-0">
                      <span>{product.fit}</span>
                      <ArrowUpRight className="h-3 w-3 text-rust" />
                    </div>

                    {/* Fluid Slide-Up Quick Add Bar */}
                    <button
                      type="button"
                      onClick={() => onQuickAdd(product, swatchIndex)}
                      className="hover-curtain-btn absolute inset-x-3 bottom-3 z-20 min-h-[42px] bg-ink/94 px-3 py-2 font-mono text-xs uppercase tracking-wider text-surface opacity-0 translate-y-2.5 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 hover:bg-rust cursor-pointer"
                    >
                      Quick Add · {product.sizes[Math.min(2, product.sizes.length - 1)]}
                    </button>
                  </HoverFlowSurface>

                  {/* Clean Unboxed Metadata */}
                  <div className="mt-3.5 flex flex-1 flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs text-muted">
                      <span>
                        {product.category} · {product.gsm}
                      </span>
                      <span>{currentVariant?.name ?? product.audience}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.slug, swatchIndex)}
                      className="mt-1.5 text-left cursor-pointer"
                    >
                      <h3 className="font-display text-[21px] font-semibold uppercase leading-tight tracking-[0.015em] text-ink group-hover:text-rust transition-colors duration-200">
                        {product.name}
                      </h3>
                    </button>

                    {/* Price & Interactive Color Swatches (Hover + Click Preview!) */}
                    <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                      <div className="flex items-baseline gap-2 font-mono tabular-nums">
                        <span className="text-[15px] font-medium text-ink">
                          {formatInr(product.priceInr)}
                        </span>
                        {product.compareAtInr && (
                          <span className="text-xs text-muted line-through">
                            {formatInr(product.compareAtInr)}
                          </span>
                        )}
                      </div>

                      <div
                        className="flex items-center gap-1.5"
                        aria-label={`Color variants for ${product.name}`}
                      >
                        {product.variants.map((variant, idx) => {
                          const selected = idx === swatchIndex;
                          return (
                            <motion.button
                              key={variant.name}
                              type="button"
                              title={variant.name}
                              aria-label={`Preview ${variant.name}`}
                              aria-pressed={selected}
                              whileHover={{ scale: 1.25 }}
                              whileTap={{ scale: 0.92 }}
                              transition={SPRING_SNAPPY}
                              onMouseEnter={() =>
                                setActiveSwatches((prev) => ({
                                  ...prev,
                                  [product.id]: idx,
                                }))
                              }
                              onClick={() =>
                                setActiveSwatches((prev) => ({
                                  ...prev,
                                  [product.id]: idx,
                                }))
                              }
                              className={`h-4 w-4 rounded-full border cursor-pointer ${
                                selected
                                  ? 'border-ink ring-1 ring-ink ring-offset-2 ring-offset-canvas'
                                  : 'border-black/20'
                              }`}
                              style={{ backgroundColor: variant.hex }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
