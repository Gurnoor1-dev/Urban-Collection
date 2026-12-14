import { eq } from 'drizzle-orm';
import { getAuth } from './auth';
import { db } from '@/db';
import { profiles } from '@/db/schema';

export async function getCurrentUser() {
  const { data: session } = await getAuth().getSession();
  if (!session?.user) return null;
  const user = session.user;
  const email = user.email.toLowerCase();
  const verified = Boolean((user as { emailVerified?: boolean }).emailVerified);
  const allowlistedAdmin = Boolean(process.env.ADMIN_EMAIL && email === process.env.ADMIN_EMAIL.toLowerCase() && verified);
  const existing = await db.select().from(profiles).where(eq(profiles.userId, user.id)).limit(1);
  if (!existing[0]) {
    const [created] = await db.insert(profiles).values({ userId: user.id, email, name: user.name || 'Customer', role: allowlistedAdmin ? 'admin' : 'customer' }).returning();
    return { session, profile: created };
  }
  if (allowlistedAdmin && existing[0].role !== 'admin') {
    const [updated] = await db.update(profiles).set({ role: 'admin', email, name: user.name || existing[0].name, updatedAt: new Date() }).where(eq(profiles.userId, user.id)).returning();
    return { session, profile: updated };
  }
  return { session, profile: existing[0] };
}

export async function requireUser() {
  const current = await getCurrentUser();
  if (!current) throw new Error('UNAUTHORIZED');
  return current;
}

export async function requireAdmin() {
  const current = await getCurrentUser();
  if (!current || current.profile.role !== 'admin') throw new Error('FORBIDDEN');
  return current;
}
