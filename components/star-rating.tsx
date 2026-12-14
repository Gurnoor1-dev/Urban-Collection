import { Star } from 'lucide-react';

export function StarRating({ value, size = 13 }: { value: number; size?: number }) {
  const rounded = Math.round(value);
  return (
    <span className="stars" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={size} fill={i < rounded ? 'currentColor' : 'none'} strokeWidth={1.5} />
      ))}
    </span>
  );
}
