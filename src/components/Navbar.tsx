import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_EDITORIAL, SPRING_SNAPPY } from './MotionPrimitives.tsx';

export type AppRoute =
  | 'home'
  | 'product'
  | 'lookbook'
  | 'stores'
  | 'account'
  | 'admin'
  | 'checkout';

interface NavbarProps {
  route: AppRoute;
  cartCount: number;
  onNavigate: (route: AppRoute) => void;
  onOpenCart: () => void;
}

const NAV_LINKS: Array<{ label: string; route: AppRoute }> = [
  { label: 'Shop', route: 'home' },
  { label: 'Lookbook', route: 'lookbook' },
  { label: 'Stores', route: 'stores' },
  { label: 'Account', route: 'account' },
  { label: 'Admin', route: 'admin' },
];

export function Navbar({
  route,
  cartCount,
  onNavigate,
  onOpenCart,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (target: AppRoute) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-8 lg:px-12">
        {/* Zone 1: Single-element Brand Wordmark */}
        <motion.button
          type="button"
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
          onClick={() => handleLinkClick('home')}
          className="font-display text-2xl font-bold uppercase tracking-[0.06em] text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rust"
        >
          Urban Collection
        </motion.button>

        {/* Zone 2: 5 Concise Single-Line Navigation Links with Sliding Layout Underline */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
          {NAV_LINKS.map((item) => {
            const active =
              route === item.route ||
              (item.route === 'home' && route === 'product');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className={`relative py-1.5 text-[15px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rust ${
                  active
                    ? 'text-ink font-medium'
                    : 'text-muted hover:text-ink hover-flow-link'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-x-0 bottom-0 h-[1.5px] bg-rust"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action with Tactile Counter Pop */}
        <div className="flex items-center gap-3 shrink-0">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15, ease: EASE_EDITORIAL }}
            onClick={onOpenCart}
            className="hover-curtain-btn inline-flex min-h-[40px] items-center gap-2.5 bg-ink px-4 py-2 text-sm text-surface transition-colors duration-150 hover:bg-rust whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
          >
            <ShoppingBag className="h-4 w-4 stroke-[1.75]" />
            <motion.span
              key={cartCount}
              initial={{ scale: 1.25, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={SPRING_SNAPPY}
              className="font-mono text-xs tracking-wider uppercase tabular-nums"
            >
              Bag ({cartCount})
            </motion.span>
          </motion.button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center border border-line text-ink md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
            aria-label="Mobile navigation"
            className="border-t border-line bg-surface px-4 py-4 md:hidden"
          >
            <div className="flex flex-col divide-y divide-line">
              {NAV_LINKS.map((item, idx) => {
                const active =
                  route === item.route ||
                  (item.route === 'home' && route === 'product');
                return (
                  <motion.button
                    key={item.route}
                    type="button"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: idx * 0.035,
                      duration: 0.22,
                      ease: EASE_EDITORIAL,
                    }}
                    onClick={() => handleLinkClick(item.route)}
                    className={`flex min-h-[44px] items-center justify-between py-2.5 text-left text-base cursor-pointer ${
                      active ? 'font-semibold text-rust' : 'text-ink'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-muted">
                      {active ? 'Current' : 'View'}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
