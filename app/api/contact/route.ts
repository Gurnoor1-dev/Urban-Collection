import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/db';
import { contactMessages } from '@/db/schema';
import { contactMessageSchema } from '@/lib/validation';
import { apiError, sameOrigin } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown';
    const limit = await rateLimit(`contact:${ip}`, 5, 3600);
    if (!limit.allowed) return NextResponse.json({ error: 'Too many messages sent. Please try again later.' }, { status: 429 });
    const parsed = contactMessageSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Please check your message details.' }, { status: 400 });
    await db.insert(contactMessages).values(parsed.data);
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (e) {
    return apiError(e);
  }
}
