import { useState, useEffect, useRef, useCallback } from 'react';
import { useSprings, animated } from '@react-spring/web';
import { useDrag } from '@use-gesture/react';
import { Loader2 } from 'lucide-react';
import MorphingPageDots from '@/components/ui/morphing-page-dots';

const BASE = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/portfolio-assets/photo-self/`;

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
  let renderedImages = photos?.length ? photos : PHOTOS;
  // Ensure we have at least 3 images for the circular math to work cleanly
  if (renderedImages.length === 2) {
    renderedImages = [...renderedImages, ...renderedImages];
  } else if (renderedImages.length === 1) {
    renderedImages = [...renderedImages, ...renderedImages, ...renderedImages];
  }

  const firstSrc = renderedImages[0];
  const [loadedFor, setLoadedFor] = useState<string | undefined>(undefined);
  const loaded = loadedFor === firstSrc;

  useEffect(() => {
    if (renderedImages.length === 0) return;
    const img = new Image();
    img.src = firstSrc;
    img.onload = () => setLoadedFor(firstSrc);
    img.onerror = () => setLoadedFor(firstSrc);
  }, [firstSrc, renderedImages.length]);

  const timerInterval = interval ?? 300000;
  const containerRef = useRef<HTMLDivElement>(null);
  const index = useRef(0);
  const [activePhoto, setActivePhoto] = useState(0);

  const [springs, api] = useSprings(renderedImages.length, (i) => {
    let dist = (i - index.current) % renderedImages.length;
    if (dist < 0) dist += renderedImages.length;
    if (dist > renderedImages.length / 2) dist -= renderedImages.length;
    return {
      x: dist * 100,
      display: Math.abs(dist) <= 1 ? 'block' : 'none',
      zIndex: Math.abs(dist) <= 1 ? 10 - Math.abs(dist) : 0,
    };
  });

  const updateSprings = useCallback((down: boolean, mx: number) => {
    const width = containerRef.current?.offsetWidth || 280;
    api.start((i) => {
      let dist = (i - index.current) % renderedImages.length;
      if (dist < 0) dist += renderedImages.length;
      if (dist > renderedImages.length / 2) dist -= renderedImages.length;
      
      const clampedMx = Math.max(-width, Math.min(width, mx));
      const xOff = (dist * width + (down ? clampedMx : 0)) / width * 100;
      
      return {
        x: xOff,
        display: dist === 0 || Math.abs(dist) <= 1 || (down && Math.abs(dist) <= 2) ? 'block' : 'none',
        zIndex: Math.abs(dist) === 0 ? 10 : Math.abs(dist) <= 1 ? 9 : (down && Math.abs(dist) <= 2) ? 8 : 0,
        immediate: down,
        config: { tension: 280, friction: 30 }
      };
    });
  }, [api, renderedImages.length]);

  const bind = useDrag(({ down, movement: [mx], distance: [distX], velocity: [vx] }) => {
    const width = containerRef.current?.offsetWidth || 280;
    
    if (!down) {
      let pages = Math.max(-1, Math.min(1, Math.round(-mx / width)));
      // If they flicked fast but didn't drag far enough to pass the halfway threshold
      if (pages === 0 && vx > 0.5 && distX > 20) {
        pages = mx < 0 ? 1 : -1;
      }
      index.current = ((index.current + pages) % renderedImages.length + renderedImages.length) % renderedImages.length;
      setActivePhoto(index.current);
      updateSprings(false, 0);
    } else {
      updateSprings(true, mx);
    }
  }, { axis: 'x', filterTaps: true, preventScroll: true });

  useEffect(() => {
    const timer = setInterval(() => {
      index.current = (index.current + 1) % renderedImages.length;
      setActivePhoto(index.current);
      updateSprings(false, 0);
    }, timerInterval);
    return () => clearInterval(timer);
  }, [updateSprings, timerInterval, renderedImages.length]);

  const goToPhoto = (targetIndex: number) => {
    index.current = targetIndex;
    setActivePhoto(targetIndex);
    updateSprings(false, 0);
  };

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      <div {...bind()} style={{ width: '100%', height: '100%', position: 'relative', touchAction: 'pan-y', cursor: 'grab' }}>
        <div className={`photo-widget-skeleton${loaded ? ' loaded' : ''}`}>
          <Loader2 className="photo-skeleton-spinner" />
        </div>
        {springs.map(({ x, display, zIndex }, i) => {
          const url = renderedImages[i];
          const pos = photoPositions?.[url] || { x: 50, y: 50 };
          return (
            <animated.img
              key={i}
              draggable={false}
              src={url}
              alt="Self photo"
              loading="lazy"
              decoding="async"
              style={{
                x: x.to(val => `${val}%`),
                display,
                zIndex,
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: `${pos.x}% ${pos.y}%`,
              }}
            />
          );
        })}
      </div>
      {renderedImages.length > 1 && (
        <div
          className="page-control photo-dots"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <MorphingPageDots
            total={renderedImages.length}
            activeIndex={activePhoto}
            onChange={goToPhoto}
            showArrows={true}
            size="sm"
            className="widget-morphing-dots"
          />
        </div>
      )}
    </div>
  );
}