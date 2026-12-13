'use client';

import { useState, type ImgHTMLAttributes, type SyntheticEvent } from 'react';

type ResilientImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  fallbackSrc: string;
};

export function ResilientImage({ src, fallbackSrc, onError, ...props }: ResilientImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);

  function handleError(event: SyntheticEvent<HTMLImageElement>) {
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      return;
    }
    onError?.(event);
  }

  return <img {...props} src={currentSrc} onError={handleError} />;
}
