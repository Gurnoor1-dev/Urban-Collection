import { redirect } from 'next/navigation';import { getCurrentUser } from '@/lib/session';import { AdminDashboard } from '@/components/admin-dashboard';
export const dynamic='force-dynamic';
export default async function AdminPage(){const current=await getCurrentUser();if(!current)redirect('/sign-in?redirectTo=/admin');if(current.profile.role!=='admin')redirect('/account');return <main className="shell"><div className="page-title"><span className="eyebrow">Back office</span><h1>Control room.</h1><p>Orders, products, customer access and store performance.</p></div><AdminDashboard/></main>}
