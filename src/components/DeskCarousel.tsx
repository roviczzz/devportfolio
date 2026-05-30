import { useState, useEffect, useRef } from 'react';

const DESK_ITEMS = [
  { src: '/desk/cat-box.png', alt: 'cat box' },
  { src: '/desk/cat-fish.png', alt: 'cat fish' },
  { src: '/desk/deer.png', alt: 'deer' },
  { src: '/desk/mc-skeleton.png', alt: 'mc skeleton' },
  { src: '/desk/tom.png', alt: 'tom' },
];

export default function DeskCarousel() {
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
          {DESK_ITEMS.slice(0, 3).map((item, i) => (
            <img key={i} src={item.src} alt={item.alt} draggable={false} />
          ))}
        </div>
        <div className="desk-slide center-items">
          {DESK_ITEMS.slice(3, 5).map((item, i) => (
            <img key={i} src={item.src} alt={item.alt} draggable={false} />
          ))}
        </div>
      </div>
    </div>
  );
}