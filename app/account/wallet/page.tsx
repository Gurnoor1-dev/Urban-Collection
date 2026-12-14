import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { AccountSidebar } from '@/components/account-sidebar';
import { WalletPanel } from '@/components/wallet-panel';

export const dynamic = 'force-dynamic';

export default async function WalletPage() {
  const current = await getCurrentUser();
  if (!current) redirect('/sign-in?redirectTo=/account/wallet');
  return (
    <main className="shell">
      <div className="page-title"><span className="eyebrow">Faster checkout</span><h1>Wallet.</h1><p>Store credit from refunds and promotions, ready to use at checkout.</p></div>
      <div className="dashboard">
        <AccountSidebar />
        <section><WalletPanel initialBalance={current.profile.walletBalanceInr} /></section>
      </div>
    </main>
  );
}
