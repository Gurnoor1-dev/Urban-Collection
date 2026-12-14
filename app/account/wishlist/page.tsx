import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { AccountSidebar } from '@/components/account-sidebar';
import { WishlistGrid } from '@/components/wishlist-grid';

export const dynamic = 'force-dynamic';

export default async function WishlistPage() {
  const current = await getCurrentUser();
  if (!current) redirect('/sign-in?redirectTo=/account/wishlist');
  return (
    <main className="shell">
      <div className="page-title"><span className="eyebrow">Saved for later</span><h1>Your wishlist.</h1><p>Pieces you&apos;ve saved — move them to your bag whenever you&apos;re ready.</p></div>
      <div className="dashboard">
        <AccountSidebar />
        <section><WishlistGrid /></section>
      </div>
    </main>
  );
}
