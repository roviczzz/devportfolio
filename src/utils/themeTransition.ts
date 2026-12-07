import type { ThemeTransitionOptions, TransitionOrigin } from './types';

export const DEFAULT_TRANSITION_DURATION = 750;
export const DEFAULT_TRANSITION_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)';

export function calculateMaxRadius(
  x: number,
  y: number,
  viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1920,
  viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 1080
): number {
  const maxDistX = Math.max(x, viewportWidth - x);
  const maxDistY = Math.max(y, viewportHeight - y);
  return Math.hypot(maxDistX, maxDistY);
}

export function prefersReducedMotion(
  win: Window | null = typeof window !== 'undefined' ? window : null
): boolean {
  if (!win || typeof win.matchMedia !== 'function') return false;
  return win.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isViewTransitionSupported(
  doc: Document | null = typeof document !== 'undefined' ? document : null
): boolean {
  return Boolean(
    doc &&
    'startViewTransition' in doc &&
    typeof (doc as { startViewTransition?: unknown }).startViewTransition === 'function'
  );
}

export async function startThemeTransition(
  updateTheme: () => void | Promise<void>,
  options: ThemeTransitionOptions = {},
  doc: Document | null = typeof document !== 'undefined' ? document : null,
  win: Window | null = typeof window !== 'undefined' ? window : null
): Promise<void> {
  if (!doc || !isViewTransitionSupported(doc) || prefersReducedMotion(win)) {
    await updateTheme();
    return;
  }

  const viewportWidth = win?.innerWidth ?? 1920;
  const viewportHeight = win?.innerHeight ?? 1080;
  const origin: TransitionOrigin = options.origin ?? {
    x: viewportWidth - 38,
    y: 38,
  };
  const duration = options.duration ?? DEFAULT_TRANSITION_DURATION;
  const easing = options.easing ?? DEFAULT_TRANSITION_EASING;
  const maxRadius = calculateMaxRadius(origin.x, origin.y, viewportWidth, viewportHeight);

  let updated = false;
  const rootStyle = doc.documentElement?.style;

  try {
    rootStyle?.setProperty('--theme-transition-x', `${origin.x}px`);
    rootStyle?.setProperty('--theme-transition-y', `${origin.y}px`);

    const transitionDoc = doc as Document & {
      startViewTransition: (callback: () => void | Promise<void>) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    const transition = transitionDoc.startViewTransition(async () => {
      updated = true;
      await updateTheme();
    });

    await transition.ready;

    const animation = doc.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${origin.x}px ${origin.y}px)`,
          `circle(${maxRadius}px at ${origin.x}px ${origin.y}px)`,
        ],
      },
      {
        duration,
        easing,
        fill: 'both',
        pseudoElement: '::view-transition-new(root)',
      }
    );

    await animation.finished.catch(() => {});
    await transition.finished.catch(() => {});
  } catch {
    if (!updated) {
      await updateTheme();
    }
  } finally {
    rootStyle?.removeProperty('--theme-transition-x');
    rootStyle?.removeProperty('--theme-transition-y');
  }
}
