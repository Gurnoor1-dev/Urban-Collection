import { NextResponse, type NextRequest } from 'next/server';
import { searchCatalog } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q') || '';
  if (q.trim().length < 2) return NextResponse.json({ results: [] });
  const results = await searchCatalog(q);
  return NextResponse.json({
    results: results.slice(0, 6).map((p) => ({ slug: p.slug, name: p.name, imageUrl: p.imageUrl, priceInr: p.priceInr, category: p.category })),
    total: results.length,
  });
}
