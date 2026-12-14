import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { AccountSidebar } from '@/components/account-sidebar';
import { AddressManager } from '@/components/address-manager';

export const dynamic = 'force-dynamic';

export default async function AddressesPage() {
  const current = await getCurrentUser();
  if (!current) redirect('/sign-in?redirectTo=/account/addresses');
  return (
    <main className="shell">
      <div className="page-title"><span className="eyebrow">Delivery details</span><h1>Saved addresses.</h1><p>Add, edit or set a default address for faster checkout.</p></div>
      <div className="dashboard">
        <AccountSidebar />
        <section><AddressManager /></section>
      </div>
    </main>
  );
}
