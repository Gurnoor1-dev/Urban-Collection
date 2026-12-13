import { useState } from 'react';
import { Shirt } from 'lucide-react';

interface StudioImageProps {
  src: string;
  alt: string;
  filter?: string;
  className?: string;
  aspectClass?: string;
  zoomOnHover?: boolean;
}

export function StudioImage({
  src,
  alt,
  filter = 'none',
  className = '',
  aspectClass = 'aspect-[3/4]',
  zoomOnHover = true,
}: StudioImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-studio ${aspectClass} ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          style={{ filter: filter && filter !== 'none' ? filter : undefined }}
          className={`h-full w-full object-cover object-center transition-transform duration-300 ease-out ${
            zoomOnHover ? 'group-hover:scale-[1.03]' : ''
          }`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-b from-[#EDE6DB] to-[#DDD3C5] p-6 text-center text-muted">
          <Shirt className="h-8 w-8 stroke-[1.3]" />
          <span className="font-display text-sm uppercase tracking-wider text-ink">
            {alt}
          </span>
        </div>
      )}
    </div>
  );
}
