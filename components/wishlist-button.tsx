'use client';
import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { authClient } from '@/lib/auth-client';

export function WishlistButton({ productId }: { productId: string }) {
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    authClient.getSession().then(({ data }) => setSignedIn(!!data?.user)).catch(() => setSignedIn(false));
  }, []);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (signedIn === false) { window.location.href = '/sign-in'; return; }
    if (busy) return;
    setBusy(true);
    try {
      if (active) {
        await fetch(`/api/wishlist/${productId}`, { method: 'DELETE' });
        setActive(false);
      } else {
        const res = await fetch('/api/wishlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId }) });
        if (res.ok) setActive(true);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" className={`wishlist-btn${active ? ' active' : ''}`} onClick={toggle} aria-pressed={active} aria-label={active ? 'Remove from wishlist' : 'Save to wishlist'}>
      <Heart size={15} fill={active ? 'currentColor' : 'none'} />
    </button>
  );
}
