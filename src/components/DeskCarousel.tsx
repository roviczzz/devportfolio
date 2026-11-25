import { useState, useEffect, useRef } from 'react';
import { getOptimizedUrl } from '../utils/images';
import { useSpring, animated } from '@react-spring/web';
import MorphingPageDots from '@/components/ui/morphing-page-dots';

const BASE = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/portfolio-assets/desk/`;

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

  // Split items into slides of up to 3 per slide
  const ITEMS_PER_SLIDE = 3;
  const slides = Array.from(
    { length: Math.ceil(items.length / ITEMS_PER_SLIDE) },
    (_, si) => items.slice(si * ITEMS_PER_SLIDE, (si + 1) * ITEMS_PER_SLIDE)
  );
  const totalSlides = slides.length;

  const [slide, setSlide] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const [{ x }, api] = useSpring(() => ({ 
    x: 0,
    config: { tension: 280, friction: 30 }
  }));

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide(s => {
        const next = (s + 1) % totalSlides;
        api.start({ x: -next * 100, immediate: false });
        return next;
      });
    }, 15000);
    return () => clearInterval(timer);
  }, [api, totalSlides]);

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
    const base = -slide * 100;
    // Clamp so the track can't drag past the first or last slide
    const clamped = Math.max(-(totalSlides - 1) * 100, Math.min(0, base + offset));
    api.start({ x: clamped, immediate: true });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (touchStart.current) {
      const dx = e.clientX - touchStart.current.x;
      let nextSlide = slide;

      if (Math.abs(dx) > 40) {
        if (dx < 0) nextSlide = Math.min(slide + 1, totalSlides - 1);
        if (dx > 0) nextSlide = Math.max(slide - 1, 0);
      }

      setSlide(nextSlide);
      api.start({ x: -nextSlide * 100, immediate: false });
    }
    touchStart.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (touchStart.current) {
      api.start({ x: -slide * 100, immediate: false });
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
        {slides.map((slideItems, si) => (
          <div key={si} className={`desk-slide${slideItems.length < ITEMS_PER_SLIDE ? ' center-items' : ''}`}>
            {slideItems.map((item, i) => (
              <img key={i} src={item.src} alt={item.alt} draggable={false} loading="lazy" decoding="async" />
            ))}
          </div>
        ))}
      </animated.div>
      {totalSlides > 1 && (
        <div
          className="page-control desk-dots"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <MorphingPageDots
            total={totalSlides}
            activeIndex={slide}
            onChange={(nextSlide) => {
              setSlide(nextSlide);
              api.start({ x: -nextSlide * 100, immediate: false });
            }}
            showArrows={true}
            size="sm"
            className="widget-morphing-dots"
          />
        </div>
      )}
    </div>
  );
}