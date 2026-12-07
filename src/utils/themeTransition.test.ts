// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  calculateMaxRadius,
  prefersReducedMotion,
  isViewTransitionSupported,
  startThemeTransition,
  DEFAULT_TRANSITION_DURATION,
  DEFAULT_TRANSITION_EASING,
} from './themeTransition';

describe('themeTransition', () => {
  describe('calculateMaxRadius', () => {
    it('calculates the maximum hypotenuse to the farthest corner', () => {
      const radius = calculateMaxRadius(100, 100, 1000, 1000);
      expect(radius).toBeCloseTo(Math.hypot(900, 900), 5);
    });

    it('works when origin is in the center', () => {
      const radius = calculateMaxRadius(500, 500, 1000, 1000);
      expect(radius).toBeCloseTo(Math.hypot(500, 500), 5);
    });

    it('works when origin is in the bottom-right corner', () => {
      const radius = calculateMaxRadius(950, 950, 1000, 1000);
      expect(radius).toBeCloseTo(Math.hypot(950, 950), 5);
    });
  });

  describe('prefersReducedMotion', () => {
    it('returns false when window or matchMedia is missing', () => {
      expect(prefersReducedMotion(null)).toBe(false);
      expect(prefersReducedMotion({} as Window)).toBe(false);
    });

    it('returns true when media query matches', () => {
      const mockWin = {
        matchMedia: vi.fn().mockReturnValue({ matches: true }),
      } as unknown as Window;
      expect(prefersReducedMotion(mockWin)).toBe(true);
      expect(mockWin.matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
    });

    it('returns false when media query does not match', () => {
      const mockWin = {
        matchMedia: vi.fn().mockReturnValue({ matches: false }),
      } as unknown as Window;
      expect(prefersReducedMotion(mockWin)).toBe(false);
    });
  });

  describe('isViewTransitionSupported', () => {
    it('returns false when document is null or lacks startViewTransition', () => {
      expect(isViewTransitionSupported(null)).toBe(false);
      expect(isViewTransitionSupported(document)).toBe(false);
    });

    it('returns true when document has startViewTransition function', () => {
      const docWithTransition = {
        startViewTransition: vi.fn(),
      } as unknown as Document;
      expect(isViewTransitionSupported(docWithTransition)).toBe(true);
    });
  });

  describe('startThemeTransition', () => {
    let updateFn: ReturnType<typeof vi.fn<() => void>>;

    beforeEach(() => {
      updateFn = vi.fn<() => void>();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('falls back to executing update callback directly when unsupported', async () => {
      await startThemeTransition(updateFn, {}, document);
      expect(updateFn).toHaveBeenCalledTimes(1);
    });

    it('falls back to executing update callback directly when prefersReducedMotion is true', async () => {
      const mockDoc = {
        startViewTransition: vi.fn(),
      } as unknown as Document;
      const mockWin = {
        matchMedia: vi.fn().mockReturnValue({ matches: true }),
      } as unknown as Window;

      await startThemeTransition(updateFn, {}, mockDoc, mockWin);
      expect(updateFn).toHaveBeenCalledTimes(1);
      expect(mockDoc.startViewTransition).not.toHaveBeenCalled();
    });

    it('executes view transition and animates root clipPath when supported', async () => {
      let callbackRan = false;
      const animateMock = vi.fn().mockReturnValue({
        finished: Promise.resolve(),
      });
      const mockDoc = {
        startViewTransition: vi.fn().mockImplementation((cb: () => void | Promise<void>) => {
          callbackRan = true;
          cb();
          return {
            ready: Promise.resolve(),
            finished: Promise.resolve(),
          };
        }),
        documentElement: {
          animate: animateMock,
        },
      } as unknown as Document;

      const mockWin = {
        innerWidth: 1000,
        innerHeight: 800,
        matchMedia: vi.fn().mockReturnValue({ matches: false }),
      } as unknown as Window;

      await startThemeTransition(
        updateFn,
        {
          origin: { x: 960, y: 40 },
          duration: 400,
          easing: 'ease-in-out',
        },
        mockDoc,
        mockWin
      );

      expect(mockDoc.startViewTransition).toHaveBeenCalledTimes(1);
      expect(callbackRan).toBe(true);
      expect(updateFn).toHaveBeenCalledTimes(1);
      expect(animateMock).toHaveBeenCalledTimes(1);

      const [keyframes, options] = animateMock.mock.calls[0];
      const expectedRadius = calculateMaxRadius(960, 40, 1000, 800);
      expect(keyframes).toEqual({
        clipPath: [
          'circle(0px at 960px 40px)',
          `circle(${expectedRadius}px at 960px 40px)`,
        ],
      });
      expect(options).toEqual({
        duration: 400,
        easing: 'ease-in-out',
        fill: 'both',
        pseudoElement: '::view-transition-new(root)',
      });
    });

    it('uses default duration and easing when not provided in options', async () => {
      const animateMock = vi.fn().mockReturnValue({
        finished: Promise.resolve(),
      });
      const mockDoc = {
        startViewTransition: vi.fn().mockImplementation((cb: () => void | Promise<void>) => {
          cb();
          return {
            ready: Promise.resolve(),
            finished: Promise.resolve(),
          };
        }),
        documentElement: {
          animate: animateMock,
        },
      } as unknown as Document;

      const mockWin = {
        innerWidth: 1000,
        innerHeight: 800,
        matchMedia: vi.fn().mockReturnValue({ matches: false }),
      } as unknown as Window;

      await startThemeTransition(updateFn, {}, mockDoc, mockWin);

      const [, options] = animateMock.mock.calls[0];
      expect(options.duration).toBe(DEFAULT_TRANSITION_DURATION);
      expect(options.easing).toBe(DEFAULT_TRANSITION_EASING);
    });

    it('handles startViewTransition errors gracefully and ensures update is run', async () => {
      const mockDoc = {
        startViewTransition: vi.fn().mockImplementation(() => {
          throw new Error('Transition rejected');
        }),
      } as unknown as Document;

      const mockWin = {
        matchMedia: vi.fn().mockReturnValue({ matches: false }),
      } as unknown as Window;

      await startThemeTransition(updateFn, {}, mockDoc, mockWin);
      expect(updateFn).toHaveBeenCalledTimes(1);
    });

    it('sets transition origin CSS variables before startViewTransition and cleans them up after finished', async () => {
      expect(DEFAULT_TRANSITION_DURATION).toBe(750);

      const events: string[] = [];
      const setProperty = vi.fn((name: string, value: string) => {
        events.push(`set:${name}=${value}`);
      });
      const removeProperty = vi.fn((name: string) => {
        events.push(`remove:${name}`);
      });
      const animateMock = vi.fn().mockReturnValue({
        finished: Promise.resolve(),
      });

      const mockDoc = {
        startViewTransition: vi.fn().mockImplementation((cb: () => void | Promise<void>) => {
          events.push('startViewTransition');
          cb();
          return {
            ready: Promise.resolve(),
            finished: Promise.resolve().then(() => {
              events.push('transitionFinished');
            }),
          };
        }),
        documentElement: {
          style: { setProperty, removeProperty },
          animate: animateMock,
        },
      } as unknown as Document;

      const mockWin = {
        innerWidth: 1000,
        innerHeight: 800,
        matchMedia: vi.fn().mockReturnValue({ matches: false }),
      } as unknown as Window;

      await startThemeTransition(updateFn, { origin: { x: 219, y: 111 } }, mockDoc, mockWin);

      expect(events).toEqual([
        'set:--theme-transition-x=219px',
        'set:--theme-transition-y=111px',
        'startViewTransition',
        'transitionFinished',
        'remove:--theme-transition-x',
        'remove:--theme-transition-y',
      ]);
    });
  });
});
