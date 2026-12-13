import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { Product } from '../types/store.ts';
import { formatInr } from '../lib/format.ts';
import { StudioImage } from './StudioImage.tsx';
import {
  EASE_EDITORIAL,
  EditorialReveal,
  HoverFlowSurface,
} from './MotionPrimitives.tsx';

interface LookbookPageProps {
  products: Product[];
  onSelectProduct: (slug: string) => void;
  onQuickAdd: (product: Product, variantIndex: number) => void;
}

const EDITORIAL_LOOKS = [
  {
    number: '01',
    title: 'Grand Trunk Morning Layer',
    location: 'Karnal Sector 12 Courtyard',
    note: 'Structured 340 GSM olive twill worn unbuttoned over a heavy clay tee and articulated ripstop cargos.',
    slugs: [
      'aravalli-twill-utility-overshirt',
      'saraswati-heavy-boxy-tee',
      'doab-ripstop-utility-cargo',
    ],
  },
  {
    number: '02',
    title: 'December Fog Uniform',
    location: 'Pehowa Saraswati Ghat Road',
    note: '460 GSM roasted espresso French terry paired with 13.5 oz charcoal selvedge cuffed cleanly above the ankle.',
    slugs: [
      'kalka-heavy-terry-hoodie',
      'nihang-raw-selvedge-straight',
      'karnal-mock-neck-studio-tee',
    ],
  },
  {
    number: '03',
    title: 'Warm Evening Resort Cut',
    location: 'Kurukshetra Old Market Veranda',
    note: 'Airy oatmeal waffle knit with open camp collar balanced against tailored earth-brown twill trousers.',
    slugs: [
      'brahmasar-waffle-knit-polo',
      'karnal-tailored-twill-trouser',
      'kurukshetra-field-overshirt',
    ],
  },
  {
    number: '04',
    title: 'Teen Campus Architecture',
    location: 'Karnal University Boulevard',
    note: 'Voluminous parachute pleats and 300 GSM pigment-dyed cotton jersey engineered for effortless everyday drape.',
    slugs: [
      'pehowa-garment-dyed-oversized-tee',
      'ambala-parachute-pleat-cargo',
      'pehowa-studio-cropped-hoodie',
    ],
  },
];

export function LookbookPage({
  products,
  onSelectProduct,
  onQuickAdd,
}: LookbookPageProps) {
  const productBySlug = new Map(products.map((p) => [p.slug, p]));

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="border-b border-line pb-10">
        <p className="text-sm text-muted">
          Editorial Journal · Season 04 · Haryana Studio Archive
        </p>
        <h1
          className="mt-3 font-display font-bold uppercase leading-[0.94] text-ink"
          style={{
            fontSize: 'clamp(2.75rem, 6vw, 5.25rem)',
            textWrap: 'balance',
          }}
        >
          Drop 04 Lookbook: Utility &amp; Restraint.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
          Four complete styling chapters assembled from our 24-piece studio archive.
          Select any garment to inspect fabric density, switch colorway washes, or add
          directly to your bag.
        </p>
      </div>

      <div className="divide-y divide-line">
        {EDITORIAL_LOOKS.map((look) => {
          const items = look.slugs
            .map((slug) => productBySlug.get(slug))
            .filter((p): p is Product => Boolean(p));

          const lookTotal = items.reduce((s, p) => s + p.priceInr, 0);

          return (
            <EditorialReveal key={look.number} className="py-14 lg:py-20">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-7">
                  <p className="font-mono text-xs text-muted">
                    Look {look.number} · {look.location}
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold uppercase text-ink sm:text-4xl">
                    {look.title}
                  </h2>
                  <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
                    {look.note}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 lg:col-span-5 lg:justify-end">
                  <div className="text-left lg:text-right">
                    <p className="font-mono text-xs text-muted">Complete 3-Piece Look</p>
                    <p className="font-mono text-lg font-medium text-ink tabular-nums">
                      {formatInr(lookTotal)}
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                    onClick={() => {
                      items.forEach((p) => onQuickAdd(p, 0));
                    }}
                    className="hover-curtain-btn min-h-[44px] bg-ink px-5 text-sm text-surface hover:bg-rust transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Add Complete Look
                  </motion.button>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3 lg:gap-8">
                {items.map((product) => (
                  <HoverFlowSurface key={product.id} className="group flex flex-col">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.slug)}
                      className="block w-full text-left cursor-pointer"
                    >
                      <StudioImage
                        src={product.imageUrl}
                        alt={product.name}
                        filter={product.baseFilter}
                        aspectClass="aspect-[3/4]"
                      />
                    </button>
                    <div className="mt-3.5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-muted">
                          {product.category} · {product.gsm}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product.slug)}
                          className="mt-1 inline-flex items-center gap-1 font-display text-xl font-semibold uppercase text-ink group-hover:text-rust text-left transition-colors cursor-pointer"
                        >
                          <span>{product.name}</span>
                          <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </button>
                      </div>
                      <span className="font-mono text-sm tabular-nums text-ink shrink-0">
                        {formatInr(product.priceInr)}
                      </span>
                    </div>
                  </HoverFlowSurface>
                ))}
              </div>
            </EditorialReveal>
          );
        })}
      </div>
    </div>
  );
}
