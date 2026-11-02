import type { Project } from '../components/ProjectModal';

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Picks the project to preview from the active palette index. Hover and arrow
 * keys both write to that index, so the last input wins. Whenever the filtered
 * list is non-empty, out-of-range indices clamp to the first project so the
 * preview is never blank; only an empty list resolves to null.
 */
export function resolvePreviewProject(
  visibleProjects: Project[],
  selectedIndex: number
): Project | null {
  if (visibleProjects.length === 0) return null;
  return visibleProjects[selectedIndex] ?? visibleProjects[0];
}
