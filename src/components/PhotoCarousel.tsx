import { useState, useEffect } from 'react';

const PHOTOS = [
  '/photo-self/photo-2.webp',
  '/photo-self/photo-3.webp',
  '/photo-self/photo-4.webp',
  '/photo-self/photo-5.webp',
  '/photo-self/photo-6.webp',
];

export default function PhotoCarousel() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((i) => (i + 1) % PHOTOS.length);
    }, 300000);
    return () => clearInterval(timer);
  }, []);

  return (
    <img src={PHOTOS[idx]} alt="Self photo" />
  );
}