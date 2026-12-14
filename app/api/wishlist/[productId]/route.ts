import { NextResponse, type NextRequest } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { wishlistItems } from '@/db/schema';
import { getCurrentUser } from '@/lib/session';
import { apiError, sameOrigin } from '@/lib/http';

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ productId: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  try {
    const current = await getCurrentUser();
    if (!current) return NextResponse.json({ error: 'Sign in to manage your wishlist.' }, { status: 401 });
    const { productId } = await params;
    await db
      .delete(wishlistItems)
      .where(and(eq(wishlistItems.userId, current.profile.userId), eq(wishlistItems.productId, productId)));
    return NextResponse.json({ success: true });
  } catch (e) {
    return apiError(e);
  }
}
