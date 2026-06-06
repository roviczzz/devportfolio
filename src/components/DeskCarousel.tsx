import { useState, useEffect, useRef } from 'react';
import { getOptimizedUrl } from '../utils/images';
import { useSpring, animated } from '@react-spring/web';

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

  const [{ x }, api] = useSpring(() => ({ 
    x: 0,
    config: { tension: 280, friction: 30 }
  }));

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide(s => {
        const next = s === 0 ? 1 : 0;
        api.start({ x: next === 0 ? 0 : -100, immediate: false });
        return next;
      });
    }, 15000);
    return () => clearInterval(timer);
  }, [api]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    touchStart.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!touchStart.current) return;
    const dx = e.clientX - touchStart.current.x;
    const width = e.currentTarget.clientWidth || 1;
    const offset = (dx / width) * 100;
    const base = slide === 0 ? 0 : -100;
    
    api.start({ x: base + offset, immediate: true });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (touchStart.current) {
      const dx = e.clientX - touchStart.current.x;
      let nextSlide = slide;
      
      if (Math.abs(dx) > 40) {
        if (dx < 0) nextSlide = 1;
        if (dx > 0) nextSlide = 0;
      }
      
      setSlide(nextSlide);
      api.start({ x: nextSlide === 0 ? 0 : -100, immediate: false });
    }
    touchStart.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (touchStart.current) {
      api.start({ x: slide === 0 ? 0 : -100, immediate: false });
    }
    touchStart.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div 
      className="desk-carousel"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      style={{ touchAction: 'pan-y', userSelect: 'none' }}
    >
      <animated.div 
        className="desk-track" 
        style={{ 
          transform: x.to(val => `translateX(${val}%)`),
          transition: 'none'
        }}
      >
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
      </animated.div>
    </div>
  );
}