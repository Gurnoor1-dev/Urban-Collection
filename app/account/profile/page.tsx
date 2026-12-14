import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { AccountSidebar } from '@/components/account-sidebar';
import { ProfileForm } from '@/components/profile-form';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const current = await getCurrentUser();
  if (!current) redirect('/sign-in?redirectTo=/account/profile');
  return (
    <main className="shell">
      <div className="page-title"><span className="eyebrow">Account settings</span><h1>Your profile.</h1><p>Keep your personal details and password up to date.</p></div>
      <div className="dashboard">
        <AccountSidebar />
        <section>
          <ProfileForm profile={{ name: current.profile.name, email: current.profile.email, phone: current.profile.phone, gender: current.profile.gender }} />
        </section>
      </div>
    </main>
  );
}
