import type { AppRoute } from './Navbar.tsx';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-line bg-ink text-[#EAE2D6]">
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-3xl font-bold uppercase tracking-wider text-surface">
              Urban Collection
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#BEB4A6]">
              Contemporary streetwear and heavyweight menswear crafted for teens and men.
              Designed and dispatched from Pehowa and Karnal, Haryana.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-xs uppercase tracking-wider text-[#A99F91]">
              Storefront
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {(
                [
                  ['home', 'Shop All 24 Pieces'],
                  ['lookbook', 'Drop 04 Lookbook'],
                  ['stores', 'Pehowa & Karnal Studios'],
                  ['account', 'Account & Order Tracking'],
                  ['admin', 'Admin Studio'],
                ] as const
              ).map(([route, label]) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="hover-flow-link text-[#DDD4C7] hover:text-surface transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono text-xs uppercase tracking-wider text-[#A99F91]">
              Haryana Flagships
            </p>
            <div className="mt-3 space-y-3 text-sm text-[#BEB4A6]">
              <p>
                <span className="text-surface">Karnal:</span> SCO 42, Sector 12 Market,
                Karnal, Haryana 132001
              </p>
              <p>
                <span className="text-surface">Pehowa:</span> Plot 18, Kurukshetra Road,
                Main Bazaar, Pehowa, Haryana 136128
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#A99F91]">
          <p>© {new Date().getFullYear()} Urban Collection Haryana. All rights reserved.</p>
          <p className="font-mono">INR (₹) · Pan-India &amp; Haryana Studio Dispatch</p>
        </div>
      </div>
    </footer>
  );
}
