// Image transform API (render) requires a paid Supabase plan.
// Until upgraded, return the original storage URL directly.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function getOptimizedUrl(url: string, _width: number, _height?: number, _quality?: number, _resizeType?: string): string {
  return url;
}
