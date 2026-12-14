'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { authClient } from '@/lib/auth-client';

const LINKS = [
  { href: '/account', label: 'Overview' },
  { href: '/account/orders', label: 'My orders' },
  { href: '/account/wishlist', label: 'Wishlist' },
  { href: '/account/addresses', label: 'Addresses' },
  { href: '/account/returns', label: 'Returns' },
  { href: '/account/wallet', label: 'Wallet' },
  { href: '/account/profile', label: 'Profile' },
];

export function AccountSidebar() {
  const pathname = usePathname();
  return (
    <aside className="side-nav">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className={pathname === l.href ? 'active' : ''}>{l.label}</Link>
      ))}
      <button className="icon-link" style={{ padding: 12 }} onClick={() => authClient.signOut().then(() => { location.href = '/'; })}>
        <LogOut size={15} /> Sign out
      </button>
    </aside>
  );
}
