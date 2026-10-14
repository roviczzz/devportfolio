const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_OBJECT = `${SUPABASE_URL}/storage/v1/object/public/portfolio-assets/`;
const SUPABASE_RENDER = `${SUPABASE_URL}/storage/v1/render/image/public/portfolio-assets/`;

export function getOptimizedUrl(url: string, width: number, height?: number, quality = 75, resizeType = 'cover'): string {
  if (!url.startsWith(SUPABASE_OBJECT)) return url;
  const path = url.slice(SUPABASE_OBJECT.length);
  const params = new URLSearchParams({ width: String(width), resize: resizeType, quality: String(quality), format: 'webp' });
  if (height) params.set('height', String(height));
  return `${SUPABASE_RENDER}${path}?${params}`;
}
