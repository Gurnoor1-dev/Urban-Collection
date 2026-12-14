'use client';
import { useRouter, useSearchParams } from 'next/navigation';

export function SortSelect({ sort }: { sort: string }) {
  const router = useRouter();
  const params = useSearchParams();
  return (
    <div className="select-wrap">
      <select
        aria-label="Sort products"
        defaultValue={sort}
        onChange={(e) => {
          const next = new URLSearchParams(params.toString());
          next.set('sort', e.target.value);
          router.push(`/shop?${next.toString()}`);
        }}
      >
        <option value="featured">Featured</option>
        <option value="newest">Newest</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="discount">Best discount</option>
      </select>
    </div>
  );
}
