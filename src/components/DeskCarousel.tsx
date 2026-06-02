import { useState, useEffect, useRef } from 'react';
import { getOptimizedUrl } from '../utils/images';

const BASE = 'https://wiwqbkijdzfyndyvmpky.supabase.co/storage/v1/object/public/portfolio-assets/desk/';

const DESK_ITEMS = [
  { src: `${BASE}cat-box.webp`, alt: 'cat box' },
  { src: `${BASE}cat-fish.webp`, alt: 'cat fish' },
  { src: `${BASE}deer.webp`, alt: 'deer' },
  { src: `${BASE}mc-skeleton.webp`, alt: 'mc skeleton' },
  { src: `${BASE}tom.webp`, alt: 'tom' },
];

interface DeskCarouselProps {
  images?: string[];
}

export default function DeskCarousel({ images }: DeskCarouselProps) {
  const items = images?.length
    ? images.map(src => ({ src: getOptimizedUrl(src, 180, 170), alt: src.split('/').pop()?.split('.')[0] || 'item' }))
    : DESK_ITEMS;
  const [slide, setSlide] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide(s => (s === 0 ? 1 : 0));
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
      if (dx < 0) setSlide(1);
      if (dx > 0) setSlide(0);
    }
    touchStart.current = null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      touchStart.current = { x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && touchStart.current) {
      const dx = e.clientX - touchStart.current.x;
      if (Math.abs(dx) > 40) {
        if (dx < 0) setSlide(1);
        if (dx > 0) setSlide(0);
      }
      touchStart.current = null;
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    touchStart.current = null;
    if (e.pointerType === 'mouse') {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div 
      className="desk-carousel"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      style={{ touchAction: 'pan-y' }}
    >
      <div className="desk-track" style={{ transform: `translateX(-${slide * 100}%)` }}>
        <div className="desk-slide">
          {items.slice(0, 3).map((item, i) => (
            <img key={i} src={item.src} alt={item.alt} draggable={false} loading="lazy" decoding="async" />
          ))}
        </div>
        <div className="desk-slide center-items">
          {items.slice(3, 5).map((item, i) => (
            <img key={i} src={item.src} alt={item.alt} draggable={false} loading="lazy" decoding="async" />
          ))}
        </div>
      </div>
    </div>
  );
}