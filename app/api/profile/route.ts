import { NextResponse, type NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { profiles } from '@/db/schema';
import { profileUpdateSchema } from '@/lib/validation';
import { getCurrentUser } from '@/lib/session';
import { apiError, sameOrigin } from '@/lib/http';

export async function PATCH(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  try {
    const current = await getCurrentUser();
    if (!current) return NextResponse.json({ error: 'Sign in to update your profile.' }, { status: 401 });
    const parsed = profileUpdateSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Please check your profile details.' }, { status: 400 });
    if (Object.keys(parsed.data).length === 0) return NextResponse.json({ profile: current.profile });
    const [updated] = await db
      .update(profiles)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(profiles.userId, current.profile.userId))
      .returning();
    return NextResponse.json({ profile: updated });
  } catch (e) {
    return apiError(e);
  }
}
