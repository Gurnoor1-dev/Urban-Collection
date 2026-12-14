import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/session';
import { AccountSidebar } from '@/components/account-sidebar';
import { ReturnsList } from '@/components/returns-list';

export const dynamic = 'force-dynamic';

export default async function ReturnsPage() {
  const current = await getCurrentUser();
  if (!current) redirect('/sign-in?redirectTo=/account/returns');
  return (
    <main className="shell">
      <div className="page-title">
        <span className="eyebrow">Changed your mind?</span>
        <h1>Returns &amp; exchange.</h1>
        <p>Track requests you&apos;ve started, or begin a new one from your <Link className="quiet-link" href="/account/orders">order history</Link>.</p>
      </div>
      <div className="dashboard">
        <AccountSidebar />
        <section><ReturnsList /></section>
      </div>
    </main>
  );
}
