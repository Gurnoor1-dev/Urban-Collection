import { getCatalog, getFilterFacets } from '@/lib/catalog';
import { ProductGrid } from '@/components/product-grid';
import { ShopFilters } from '@/components/shop-filters';
import { SortSelect } from '@/components/sort-select';

export const dynamic = 'force-dynamic';

type SearchParams = Record<string, string | string[] | undefined>;

export default async function ShopPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const get = (k: string) => (Array.isArray(sp[k]) ? sp[k]?.[0] : sp[k]) || '';
  const category = get('category');
  const audience = get('audience');
  const size = get('size');
  const color = get('color');
  const fabric = get('fabric');
  const maxPrice = get('maxPrice');
  const sort = get('sort') || 'featured';

  const all = await getCatalog();
  const facets = getFilterFacets(all);

  let products = all.filter((p) => {
    if (category && p.category !== category) return false;
    if (audience && p.audience !== audience) return false;
    if (fabric && p.fabric !== fabric) return false;
    if (maxPrice && p.priceInr > Number(maxPrice)) return false;
    if (size && !p.variants.some((v) => v.size === size && v.stockCount > 0)) return false;
    if (color && !p.variants.some((v) => v.colorName === color)) return false;
    return true;
  });

  if (sort === 'newest') products = [...products].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  else if (sort === 'price-asc') products = [...products].sort((a, b) => a.priceInr - b.priceInr);
  else if (sort === 'price-desc') products = [...products].sort((a, b) => b.priceInr - a.priceInr);
  else if (sort === 'discount') products = [...products].filter((p) => p.compareAtInr).sort((a, b) => (b.compareAtInr! - b.priceInr) - (a.compareAtInr! - a.priceInr));
  else products = [...products].sort((a, b) => Number(b.featured) - Number(a.featured));

  return (
    <main className="shell">
      <div className="page-title">
        <span className="eyebrow">The collection</span>
        <h1>{category || audience || 'Everyday, elevated.'}</h1>
        <p>Easy layers, considered fits and hardworking essentials. Find the pieces that become your uniform.</p>
      </div>
      <div className="shop-layout">
        <ShopFilters facets={facets} />
        <div>
          <div className="sort-bar">
            <span className="result-count">{products.length} {products.length === 1 ? 'piece' : 'pieces'}</span>
            <SortSelect sort={sort} />
          </div>
          <ProductGrid products={products} />
        </div>
      </div>
    </main>
  );
}
