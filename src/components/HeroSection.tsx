import { useRef } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import type { Product } from '../types/store.ts';
import { formatInr } from '../lib/format.ts';
import { StudioImage } from './StudioImage.tsx';
import { EASE_EDITORIAL, HoverFlowSurface } from './MotionPrimitives.tsx';

interface HeroSectionProps {
  featuredProducts: Product[];
  onShopNow: () => void;
  onSelectProduct: (slug: string) => void;
  onOpenLookbook: () => void;
}

export function HeroSection({
  featuredProducts,
  onShopNow,
  onSelectProduct,
  onOpenLookbook,
}: HeroSectionProps) {
  const showcase = featuredProducts.slice(0, 3);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: stripRef,
    offset: ['start end', 'end start'],
  });

  // Subtle architectural vertical parallax on the middle studio plate
  const centerParallaxY = useTransform(scrollYProgress, [0, 1], [14, -18]);

  return (
    <section className="border-b border-line bg-canvas">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-20">
        {/* Bold, Type-Led Editorial Header with Masked Line Stagger */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
              className="mb-4 text-sm text-muted"
            >
              Pehowa &amp; Karnal, Haryana · Drop 04 · Contemporary Streetwear for Teens &amp; Men
            </motion.p>

            <h1
              className="font-display text-ink font-bold uppercase leading-[0.92] tracking-[-0.015em]"
              style={{
                fontSize: 'clamp(3.25rem, 8.2vw, 7.25rem)',
                textWrap: 'balance',
              }}
            >
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.05, ease: EASE_EDITORIAL }}
                  className="block"
                >
                  Earth-Toned Utility
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.14, ease: EASE_EDITORIAL }}
                  className="block"
                >
                  Built for Every Street.
                </motion.span>
              </span>
            </h1>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22, ease: EASE_EDITORIAL }}
            className="flex flex-col justify-end gap-6 lg:col-span-4 lg:pb-2"
          >
            <p className="text-base leading-relaxed text-muted max-w-[42ch]">
              Heavyweight 280 to 500 GSM cotton jerseys, structured twill overshirts,
              articulated cargos, and shuttle-loomed selvedge denim cut for the next
              generation across North India.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                onClick={onShopNow}
                className="hover-curtain-btn group inline-flex min-h-[44px] items-center gap-2.5 bg-rust px-6 py-3 text-sm font-medium text-surface transition-colors duration-150 hover:bg-rust-dark whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
              >
                <span>Shop the 24-Piece Drop</span>
                <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                onClick={onOpenLookbook}
                className="inline-flex min-h-[44px] items-center border border-ink px-5 py-3 text-sm text-ink transition-colors duration-200 hover:bg-ink hover:text-surface whitespace-nowrap shrink-0 cursor-pointer"
              >
                View Lookbook
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Curated 3-Frame Consistent Studio Preview Strip with Parallax & Pointer Hover Flow */}
        {showcase.length > 0 && (
          <div
            ref={stripRef}
            className="mt-12 grid grid-cols-1 gap-6 border-t border-line pt-10 sm:grid-cols-3 lg:gap-8"
          >
            {showcase.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: 0.24 + index * 0.1,
                  ease: EASE_EDITORIAL,
                }}
                style={index === 1 ? { y: centerParallaxY } : undefined}
              >
                <HoverFlowSurface className="group">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product.slug)}
                    className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rust"
                  >
                    <div className="relative overflow-hidden">
                      <StudioImage
                        src={product.imageUrl}
                        alt={product.name}
                        filter={product.baseFilter}
                        aspectClass="aspect-[3/4]"
                      />
                      {/* Editorial Hover Inspection Strip */}
                      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between bg-canvas/92 px-3.5 py-2.5 text-xs text-ink opacity-0 translate-y-2 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:translate-y-0">
                        <span className="font-mono uppercase tracking-wider">
                          Inspect Garment
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-rust transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </div>

                    <div className="mt-3.5 flex items-baseline justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-muted">
                          0{index + 1}. {product.category} · {product.gsm}
                        </p>
                        <h2 className="mt-1 font-display text-xl font-semibold uppercase tracking-wide text-ink group-hover:text-rust transition-colors truncate">
                          {product.name}
                        </h2>
                      </div>
                      <span className="font-mono text-sm font-medium text-ink tabular-nums shrink-0">
                        {formatInr(product.priceInr)}
                      </span>
                    </div>
                  </button>
                </HoverFlowSurface>
              </motion.div>
            ))}
          </div>
        )}

        {/* Grounded Studio Metrics Row */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-t border-line pt-8 md:grid-cols-4">
          {[
            ['24 Studio Pieces', 'Photographed in one cohesive sandstone archive'],
            ['Pehowa & Karnal', 'Same-day runner delivery & in-store studio pickup'],
            ['240–500 GSM', 'Combed cotton jersey, twill, ripstop & selvedge'],
            ['Free Shipping ₹2,499+', 'Pan-India tracked courier with 7-day easy exchange'],
          ].map(([title, sub], idx) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.06,
                ease: EASE_EDITORIAL,
              }}
            >
              <p className="font-display text-2xl font-semibold text-ink tabular-nums">
                {title}
              </p>
              <p className="mt-1 text-sm text-muted">{sub}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
