'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { useCart } from './cart-provider';

type SearchResult = { slug: string; name: string; imageUrl: string; priceInr: number; category: string };

export function SiteHeader() {
  const { count } = useCart();
  const router = useRouter();
  const [user, setUser] = useState<{ name?: string } | null>(null);
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    authClient.getSession().then(({ data }) => setUser(data?.user ? { name: data.user.name } : null)).catch(() => setUser(null));
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 60);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen || query.trim().length < 2) { setResults([]); return; }
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(query)}`).then((r) => r.json()).then((d) => setResults(d.results || [])).catch(() => setResults([]));
    }, 220);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  const navLinks = [
    { href: '/shop', label: 'Shop' },
    { href: '/lookbook', label: 'Lookbook' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <header className="header">
      <div className="shell header-inner">
        <Link href="/" className="brand">
          <span className="brand-mark">UC</span> URBAN<span style={{ fontWeight: 400 }}>COLLECTION</span>
        </Link>
        <nav className="nav">
          {navLinks.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
        </nav>
        <div className="header-actions">
          <button className="icon-link search-toggle" onClick={() => setSearchOpen(true)} aria-label="Search">
            <Search size={17} />
          </button>
          <Link className="icon-link hide-mobile" href="/account/wishlist" aria-label="Wishlist">
            <Heart size={17} />
          </Link>
          <Link className="icon-link" href={user ? '/account' : '/sign-in'}>
            <UserRound size={17} />
            <span className="hide-mobile">{user ? 'Account' : 'Sign in'}</span>
          </Link>
          <Link className="icon-link" href="/cart" aria-label="Bag">
            <ShoppingBag size={17} />
            {count > 0 && <span className="count">{count}</span>}
          </Link>
          <button className="mobile-menu icon-link" onClick={() => setMenu(!menu)} aria-label="Toggle navigation">
            {menu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menu && (
        <div className="mobile-only shell" style={{ padding: '0 0 18px', display: 'grid', gap: 15 }}>
          {navLinks.map((l) => <Link key={l.href} href={l.href} onClick={() => setMenu(false)}>{l.label}</Link>)}
          <Link href="/account/wishlist" onClick={() => setMenu(false)}>Wishlist</Link>
          <Link href={user ? '/account' : '/sign-in'} onClick={() => setMenu(false)}>{user ? 'My account' : 'Sign in'}</Link>
        </div>
      )}

      {searchOpen && (
        <div className="search-overlay" onClick={() => setSearchOpen(false)}>
          <div className="search-overlay-panel" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={submitSearch} className="search-bar">
              <Search size={16} />
              <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tees, jackets, fabrics…" aria-label="Search products" />
              <button type="button" className="icon-link" onClick={() => setSearchOpen(false)} aria-label="Close search"><X size={16} /></button>
            </form>
            {results.length > 0 && (
              <div className="search-quick-list">
                {results.map((r) => (
                  <Link key={r.slug} href={`/product/${r.slug}`} className="search-quick-row" onClick={() => setSearchOpen(false)}>
                    <Image src={r.imageUrl} alt={r.name} width={48} height={58} unoptimized />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{r.name}</div>
                      <div className="muted" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.06em' }}>{r.category}</div>
                    </div>
                    <strong style={{ fontSize: 12 }}>₹{r.priceInr.toLocaleString('en-IN')}</strong>
                  </Link>
                ))}
              </div>
            )}
            {query.trim().length >= 2 && results.length === 0 && (
              <p className="muted" style={{ fontSize: 12, padding: '16px 10px 0' }}>No matches yet — press enter to see full results.</p>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
