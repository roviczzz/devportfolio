import { useState, useEffect, useRef } from 'react';
import { useTransition, animated } from '@react-spring/web';

const BASE = 'https://wiwqbkijdzfyndyvmpky.supabase.co/storage/v1/object/public/portfolio-assets/photo-self/';

const PHOTOS = [
  `${BASE}photo-2.webp`,
  `${BASE}photo-3.webp`,
  `${BASE}photo-4.webp`,
  `${BASE}photo-5.webp`,
  `${BASE}photo-6.webp`,
];

interface PhotoCarouselProps {
  photos?: string[];
  interval?: number;
  photoPositions?: Record<string, { x: number; y: number }>;
}

export default function PhotoCarousel({ photos, interval, photoPositions }: PhotoCarouselProps) {
  const images = photos?.length ? photos : PHOTOS;
  const timerInterval = interval ?? 300000;
  const [idx, setIdx] = useState(0);
  const preloadRef = useRef<HTMLLinkElement | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((i) => (i + 1) % images.length);
    }, timerInterval);
    return () => clearInterval(timer);
  }, [images.length, timerInterval]);

  useEffect(() => {
    const nextUrl = images[(idx + 1) % images.length];
    if (preloadRef.current) preloadRef.current.remove();
    const link = document.createElement('link');
    link.rel = 'preload'; link.as = 'image'; link.href = nextUrl;
    document.head.appendChild(link);
    preloadRef.current = link;
    return () => { link.remove(); if (preloadRef.current === link) preloadRef.current = null; };
  }, [idx, images]);

  const transitions = useTransition(idx, {
    keys: idx,
    from: { opacity: 0 },
    enter: { opacity: 1 },
    leave: { opacity: 0 },
    config: { duration: 800 },
  });

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      {transitions((style, i) => {
        const url = images[i];
        const pos = photoPositions?.[url] || { x: 50, y: 50 };
        return (
          <animated.img
            src={url}
            alt="Self photo"
            loading="lazy"
            decoding="async"
            style={{ 
              ...style,
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover', 
              objectPosition: `${pos.x}% ${pos.y}%` 
            }}
          />
        );
      })}
    </div>
  );
}