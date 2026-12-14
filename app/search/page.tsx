import { searchCatalog, getFilterFacets } from '@/lib/catalog';
import { ProductGrid } from '@/components/product-grid';
import { ShopFilters } from '@/components/shop-filters';

export const dynamic = 'force-dynamic';

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const get = (k: string) => (Array.isArray(sp[k]) ? sp[k]?.[0] : sp[k]) || '';
  const q = get('q');
  const category = get('category');
  const size = get('size');
  const color = get('color');
  const fabric = get('fabric');
  const maxPrice = get('maxPrice');

  const matches = q ? await searchCatalog(q) : [];
  const facets = getFilterFacets(matches);

  const products = matches.filter((p) => {
    if (category && p.category !== category) return false;
    if (fabric && p.fabric !== fabric) return false;
    if (maxPrice && p.priceInr > Number(maxPrice)) return false;
    if (size && !p.variants.some((v) => v.size === size && v.stockCount > 0)) return false;
    if (color && !p.variants.some((v) => v.colorName === color)) return false;
    return true;
  });

  return (
    <main className="shell">
      <div className="page-title">
        <span className="eyebrow">Search</span>
        <h1>{q ? `Results for “${q}”` : 'Search Urban Collection'}</h1>
        <p>{q ? `${products.length} ${products.length === 1 ? 'piece matches' : 'pieces match'} your search.` : 'Use the search icon in the header to find tees, jackets, fabrics and more.'}</p>
      </div>
      {q && (
        <div className="shop-layout">
          <ShopFilters facets={facets} basePath="/search" />
          <div>
            <ProductGrid products={products} />
          </div>
        </div>
      )}
    </main>
  );
}
