// Image transform API (render) requires a paid Supabase plan.
// Until upgraded, return the original storage URL directly.
export function getOptimizedUrl(url: string, _width: number, _height?: number, _quality = 75, _resizeType = 'cover'): string {
  return url;
}
