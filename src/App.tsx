import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type {
  CartItem,
  OrderRecord,
  Product,
  UserProfile,
} from './types/store.ts';
import {
  auth,
  authFetch,
  logOut,
  signInWithGoogle,
} from './lib/firebase.ts';
import { loadPersistedCart, savePersistedCart } from './lib/format.ts';
import { Navbar, type AppRoute } from './components/Navbar.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { ProductCatalog } from './components/ProductCatalog.tsx';
import { HeritageStorySection } from './components/HeritageStorySection.tsx';
import { ProductDetailPage } from './components/ProductDetailPage.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CheckoutFlow } from './components/CheckoutFlow.tsx';
import { LookbookPage } from './components/LookbookPage.tsx';
import { StoresPage } from './components/StoresPage.tsx';
import { AccountPage } from './components/AccountPage.tsx';
import { AdminPanel } from './components/AdminPanel.tsx';
import { Footer } from './components/Footer.tsx';
import {
  EASE_EDITORIAL,
  ScrollProgressBar,
} from './components/MotionPrimitives.tsx';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState<number>(0);

  const [products, setProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    loadPersistedCart(),
  );
  const [cartOpen, setCartOpen] = useState(false);

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [userOrders, setUserOrders] = useState<OrderRecord[]>([]);
  const [authLoading, setAuthLoading] = useState(true);

  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2400);
  }, []);

  useEffect(() => {
    savePersistedCart(cartItems);
  }, [cartItems]);

  const fetchCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load products.');
      setProducts(data.products ?? []);
    } catch (err) {
      setCatalogError(
        err instanceof Error
          ? err.message
          : 'Unable to load Urban Collection catalog.',
      );
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const syncAccountFromBackend = useCallback(async () => {
    try {
      const res = await authFetch('/api/account/me');
      if (!res.ok) return;
      const data = await res.json();
      setUserProfile(data.user ?? null);
      setUserOrders(data.orders ?? []);
    } catch {
      // User not signed in or network error
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        await syncAccountFromBackend();
      } else {
        setUserProfile(null);
        setUserOrders([]);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, [syncAccountFromBackend]);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      await syncAccountFromBackend();
      notify('Signed in to Urban Collection');
    } catch (err) {
      console.error('Sign-in failed:', err);
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setUserProfile(null);
    setUserOrders([]);
    notify('Signed out');
  };

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (slug: string, initialVariant = 0) => {
    setSelectedSlug(slug);
    setSelectedVariantIndex(initialVariant);
    setRoute('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToBag = useCallback(
    ({
      product,
      variantIndex,
      size,
      quantity,
    }: {
      product: Product;
      variantIndex: number;
      size: string;
      quantity: number;
    }) => {
      const variant = product.variants[variantIndex] ?? {
        name: 'Studio Finish',
        hex: '#8C3B24',
        filter: product.baseFilter,
      };
      const key = `${product.id}-${variant.name}-${size}`;
      setCartItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key
              ? { ...i, quantity: Math.min(10, i.quantity + quantity) }
              : i,
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            category: product.category,
            priceInr: product.priceInr,
            imageUrl: product.imageUrl,
            variantName: variant.name,
            variantHex: variant.hex,
            variantFilter: variant.filter,
            size,
            quantity,
          },
        ];
      });
      setCartOpen(true);
    },
    [],
  );

  const handleQuickAdd = useCallback(
    (product: Product, variantIndex: number) => {
      const defaultSize =
        product.sizes[Math.min(2, product.sizes.length - 1)] ?? 'M';
      handleAddToBag({
        product,
        variantIndex,
        size: defaultSize,
        quantity: 1,
      });
    },
    [handleAddToBag],
  );

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleOrderComplete = (order: OrderRecord) => {
    setCartItems([]);
    setUserOrders((prev) => [order, ...prev]);
    fetchCatalog();
  };

  const totalBagCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const activeProduct = useMemo(
    () => products.find((p) => p.slug === selectedSlug) ?? null,
    [products, selectedSlug],
  );

  const featuredProducts = useMemo(() => {
    const featured = products.filter((p) => p.featured);
    return featured.length >= 3 ? featured : products.slice(0, 3);
  }, [products]);

  const relatedProducts = useMemo(() => {
    if (!activeProduct) return [];
    return products
      .filter(
        (p) =>
          p.id !== activeProduct.id && p.category !== activeProduct.category,
      )
      .slice(0, 4);
  }, [products, activeProduct]);

  const pageKey = route === 'product' ? `product-${selectedSlug ?? 'none'}` : route;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-canvas text-ink">
        <ScrollProgressBar />

        <Navbar
          route={route}
          cartCount={totalBagCount}
          onNavigate={navigate}
          onOpenCart={() => setCartOpen(true)}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={pageKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
            >
              {route === 'home' && (
                <>
                  <HeroSection
                    featuredProducts={featuredProducts}
                    onShopNow={() =>
                      document
                        .getElementById('catalog')
                        ?.scrollIntoView({ behavior: 'smooth' })
                    }
                    onSelectProduct={(slug) => handleSelectProduct(slug, 0)}
                    onOpenLookbook={() => navigate('lookbook')}
                  />
                  <ProductCatalog
                    products={products}
                    loading={catalogLoading}
                    error={catalogError}
                    onSelectProduct={handleSelectProduct}
                    onQuickAdd={handleQuickAdd}
                  />
                  <HeritageStorySection onNavigate={navigate} />
                </>
              )}

              {route === 'product' && activeProduct && (
                <ProductDetailPage
                  product={activeProduct}
                  initialVariantIndex={selectedVariantIndex}
                  relatedProducts={relatedProducts}
                  onBack={() => navigate('home')}
                  onSelectProduct={(slug) => handleSelectProduct(slug, 0)}
                  onAddToBag={handleAddToBag}
                />
              )}

              {route === 'product' && !activeProduct && (
                <div className="mx-auto max-w-xl px-4 py-20 text-center">
                  <h1 className="font-display text-3xl uppercase text-ink">
                    Garment Not Found
                  </h1>
                  <button
                    type="button"
                    onClick={() => navigate('home')}
                    className="mt-6 bg-ink px-5 py-2.5 text-sm text-surface hover:bg-rust cursor-pointer"
                  >
                    Return to Store
                  </button>
                </div>
              )}

              {route === 'lookbook' && (
                <LookbookPage
                  products={products}
                  onSelectProduct={(slug) => handleSelectProduct(slug, 0)}
                  onQuickAdd={handleQuickAdd}
                />
              )}

              {route === 'stores' && <StoresPage />}

              {route === 'account' && (
                <AccountPage
                  userProfile={userProfile}
                  orders={userOrders}
                  authLoading={authLoading}
                  onSignIn={handleSignIn}
                  onSignOut={handleSignOut}
                  onProfileUpdated={(updated) => setUserProfile(updated)}
                  onRefreshAccount={syncAccountFromBackend}
                  onOpenAdmin={() => navigate('admin')}
                />
              )}

              {route === 'admin' && (
                <AdminPanel
                  userProfile={userProfile}
                  authLoading={authLoading}
                  onSignIn={handleSignIn}
                  onCatalogMutated={fetchCatalog}
                />
              )}

              {route === 'checkout' && (
                <CheckoutFlow
                  items={cartItems}
                  userProfile={userProfile}
                  onOrderComplete={handleOrderComplete}
                  onBackToShop={() => navigate('home')}
                  onViewAccount={() => navigate('account')}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer onNavigate={navigate} />

        <CartDrawer
          open={cartOpen}
          items={cartItems}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onCheckout={() => {
            setCartOpen(false);
            navigate('checkout');
          }}
        />

        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
              className="fixed bottom-5 right-5 z-50 border border-ink bg-ink px-4 py-3 font-mono text-xs text-surface shadow-lg"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
