import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { walletTransactions } from '@/db/schema';
import { getCurrentUser } from '@/lib/session';
import { apiError } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const current = await getCurrentUser();
    if (!current) return NextResponse.json({ error: 'Sign in to view your wallet.' }, { status: 401 });
    const transactions = await db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.userId, current.profile.userId))
      .orderBy(desc(walletTransactions.createdAt))
      .limit(100);
    return NextResponse.json({ balanceInr: current.profile.walletBalanceInr, transactions });
  } catch (e) {
    return apiError(e);
  }
}
