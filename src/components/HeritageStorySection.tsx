import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { AppRoute } from './Navbar.tsx';
import { EASE_EDITORIAL, EditorialReveal } from './MotionPrimitives.tsx';

interface HeritageStorySectionProps {
  onNavigate: (route: AppRoute) => void;
}

export function HeritageStorySection({ onNavigate }: HeritageStorySectionProps) {
  return (
    <section className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <EditorialReveal className="lg:col-span-6">
            <p className="text-sm text-muted">
              Rooted in Haryana · Founded in Pehowa &amp; Karnal
            </p>
            <h2
              className="mt-3 font-display font-bold uppercase leading-[0.96] text-ink"
              style={{
                fontSize: 'clamp(2.25rem, 4.5vw, 4rem)',
                textWrap: 'balance',
              }}
            >
              Small-Batch Streetwear Tailored Beyond the Metro.
            </h2>
            <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-muted">
              Urban Collection started with one simple conviction between Pehowa Main Bazaar
              and Karnal Sector 12: teens and men across Haryana deserve heavyweight
              architectural fits, natural earth pigments, and durable cotton weaves without
              imported markups.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                onClick={() => onNavigate('stores')}
                className="hover-curtain-btn group inline-flex min-h-[44px] items-center gap-2 bg-ink px-6 text-sm text-surface hover:bg-rust transition-colors cursor-pointer"
              >
                <span>Visit Our Haryana Studios</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                onClick={() => onNavigate('lookbook')}
                className="inline-flex min-h-[44px] items-center border border-line px-5 text-sm text-ink hover:border-ink transition-colors cursor-pointer"
              >
                Explore Drop 04 Journal
              </motion.button>
            </div>
          </EditorialReveal>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-6">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
              className="border border-line bg-canvas p-6 transition-colors hover:border-ink/40"
            >
              <p className="font-mono text-xs text-muted">01. Pehowa Origin Studio</p>
              <h3 className="mt-2 font-display text-2xl font-bold uppercase text-ink">
                Kurukshetra Road
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Near Main Bazaar, Pehowa 136128. Home to our pattern desk, teen fit lab,
                and 2-hour express online pickup counter.
              </p>
            </motion.div>
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
              className="border border-line bg-canvas p-6 transition-colors hover:border-ink/40"
            >
              <p className="font-mono text-xs text-muted">02. Karnal Flagship</p>
              <h3 className="mt-2 font-display text-2xl font-bold uppercase text-ink">
                Sector 12 Market
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                SCO 42, Sector 12, Karnal 132001. Full 24-piece studio archive with an
                in-house alteration tailor and pan-India dispatch hub.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
