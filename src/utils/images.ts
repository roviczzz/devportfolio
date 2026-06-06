const SUPABASE_OBJECT = 'https://wiwqbkijdzfyndyvmpky.supabase.co/storage/v1/object/public/portfolio-assets/';
const SUPABASE_RENDER = 'https://wiwqbkijdzfyndyvmpky.supabase.co/storage/v1/render/image/public/portfolio-assets/';

export function getOptimizedUrl(url: string, width: number, height?: number, quality = 75, resizeType = 'cover'): string {
  if (!url.startsWith(SUPABASE_OBJECT)) return url;
  const path = url.slice(SUPABASE_OBJECT.length);
  const params = new URLSearchParams({ width: String(width), resize: resizeType, quality: String(quality), format: 'webp' });
  if (height) params.set('height', String(height));
  return `${SUPABASE_RENDER}${path}?${params}`;
}
