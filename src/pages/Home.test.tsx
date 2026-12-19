// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

let pendingResolvers: Array<() => void> = [];

vi.mock('asciify-engine/field', () => ({
  isGlyphFieldSupported: () => false,
  mountGlyphField: vi.fn(),
}));

vi.mock('../utils/supabase', () => {
  const makeQuery = () => {
    const promise = new Promise<{ data: unknown[]; error: null }>((resolve) => {
      pendingResolvers.push(() => resolve({ data: [], error: null }));
    });
    const chain: Record<string, unknown> = {
      select: () => chain,
      order: () => chain,
      limit: () => chain,
      eq: () => chain,
      maybeSingle: () =>
        new Promise<{ data: null; error: null }>((resolve) => {
          pendingResolvers.push(() => resolve({ data: null, error: null }));
        }),
      then: promise.then.bind(promise),
      catch: promise.catch.bind(promise),
    };
    return chain;
  };
  return {
    supabase: {
      from: () => makeQuery(),
    },
  };
});

import Home from './Home';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

beforeEach(() => {
  window.localStorage.clear();
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline in unit test'));
});

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
  pendingResolvers = [];
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('Home theme toggle load sync', () => {
  it('omits the fixed floating theme toggle and keeps landing-page hidden until site components finish loading', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(<Home />);
    });

    const toggleWrap = host.querySelector<HTMLElement>('.fixed-theme-toggle-wrap');
    const landingPage = host.querySelector<HTMLElement>('.landing-page');

    expect(toggleWrap).toBeNull();
    expect(landingPage).not.toBeNull();
    expect(landingPage!.style.opacity).toBe('0');
  });

  it('starts lower section containers hidden with a downward translateY offset until ready', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(<Home />);
    });

    const landingPage = host.querySelector<HTMLElement>('.landing-page');
    expect(landingPage).not.toBeNull();

    const aboutSection = landingPage!.querySelector<HTMLElement>('.about-section');
    expect(aboutSection).not.toBeNull();
    expect(aboutSection!.style.opacity).toBe('0');
    expect(aboutSection!.style.transform).toBe('translateY(16px)');

    const lowerTwoCols = landingPage!.querySelectorAll<HTMLElement>(':scope > .two-col');
    const projectsSection = landingPage!.querySelector<HTMLElement>(':scope > .projects-section');
    const footer = landingPage!.querySelector<HTMLElement>(':scope > .footer');

    expect(lowerTwoCols.length).toBe(2);
    expect(projectsSection).not.toBeNull();
    expect(footer).not.toBeNull();

    const sections = [lowerTwoCols[0], projectsSection!, lowerTwoCols[1], footer!];
    for (const section of sections) {
      expect(section.style.opacity).toBe('0');
      expect(section.style.transform).toBe('translateY(24px)');
    }
  });

  it('renders cleanly when prefers-reduced-motion is enabled', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    try {
      host = document.createElement('div');
      document.body.appendChild(host);
      root = createRoot(host);

      await act(async () => {
        root!.render(<Home />);
      });

      const footer = host.querySelector<HTMLElement>('.landing-page > .footer');
      expect(footer).not.toBeNull();
      expect(footer!.style.opacity).toBe('0');
    } finally {
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: originalMatchMedia,
      });
    }
  });

  it('blurs Projects and Certifications View All buttons on click', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const originalResizeObserver = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };

    try {
      host = document.createElement('div');
      document.body.appendChild(host);
      root = createRoot(host);

      await act(async () => {
        root!.render(<Home />);
      });

      const viewAllButtons = host.querySelectorAll<HTMLButtonElement>('button.view-all-btn');
      expect(viewAllButtons.length).toBe(2);

      for (const button of viewAllButtons) {
        act(() => {
          button.focus();
          expect(document.activeElement).toBe(button);
          button.click();
        });
        expect(document.activeElement).not.toBe(button);

        const rafCallbacks: FrameRequestCallback[] = [];
        const rafSpy = vi
          .spyOn(window, 'requestAnimationFrame')
          .mockImplementation((cb: FrameRequestCallback) => {
            rafCallbacks.push(cb);
            return rafCallbacks.length;
          });
        const cancelRafSpy = vi
          .spyOn(window, 'cancelAnimationFrame')
          .mockImplementation(() => {});

        try {
          act(() => {
            window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          });

          act(() => {
            button.focus();
            rafCallbacks.forEach((cb) => cb(0));
          });

          expect(document.activeElement).not.toBe(button);
        } finally {
          rafSpy.mockRestore();
          cancelRafSpy.mockRestore();
        }
      }
    } finally {
      globalThis.ResizeObserver = originalResizeObserver;
    }
  });

  it('reveals lower sections only when scrolled into view via IntersectionObserver', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const originalMatchMedia = window.matchMedia;
    const originalIntersectionObserver = globalThis.IntersectionObserver;

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    let observerCallback: IntersectionObserverCallback | null = null;
    const observed: Element[] = [];
    const unobserved: Element[] = [];

    globalThis.IntersectionObserver = class {
      constructor(cb: IntersectionObserverCallback) {
        observerCallback = cb;
      }
      observe(target: Element) {
        observed.push(target);
      }
      unobserve(target: Element) {
        unobserved.push(target);
      }
      disconnect() {}
      takeRecords() {
        return [];
      }
      root = null;
      rootMargin = '';
      thresholds = [];
    } as unknown as typeof IntersectionObserver;

    try {
      host = document.createElement('div');
      document.body.appendChild(host);
      root = createRoot(host);

      await act(async () => {
        root!.render(<Home />);
      });

      await act(async () => {
        for (const resolve of pendingResolvers) resolve();
        await Promise.resolve();
      });

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 30));
      });

      act(() => {
        for (const img of host!.querySelectorAll<HTMLImageElement>('.landing-page img')) {
          img.dispatchEvent(new Event('load'));
        }
      });

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 30));
      });

      const landingPage = host.querySelector<HTMLElement>('.landing-page')!;
      const lowerTwoCols = landingPage.querySelectorAll<HTMLElement>(':scope > .two-col');
      const projectsSection = landingPage.querySelector<HTMLElement>(':scope > .projects-section')!;
      const footer = landingPage.querySelector<HTMLElement>(':scope > .footer')!;
      const sections = [lowerTwoCols[0], projectsSection, lowerTwoCols[1], footer];

      const scrollHint = host.querySelector<HTMLButtonElement>('button.scroll-hint-btn')!;
      expect(scrollHint).not.toBeNull();

      let nextTop = window.innerHeight + 500;
      vi.spyOn(lowerTwoCols[0], 'getBoundingClientRect').mockImplementation(() => ({
        top: nextTop,
        bottom: nextTop + 200,
        left: 0,
        right: 800,
        width: 800,
        height: 200,
        x: 0,
        y: nextTop,
        toJSON: () => {},
      }));

      act(() => {
        window.dispatchEvent(new Event('scroll'));
      });
      expect(scrollHint.classList.contains('is-visible')).toBe(false);

      nextTop = window.innerHeight + 100;
      act(() => {
        window.dispatchEvent(new Event('scroll'));
      });
      expect(scrollHint.classList.contains('is-visible')).toBe(true);

      expect(observed.length).toBe(4);
      for (const section of sections) {
        expect(section.dataset.revealed).toBe('false');
      }

      act(() => {
        observerCallback!(
          [{ isIntersecting: true, target: projectsSection } as unknown as IntersectionObserverEntry],
          {} as IntersectionObserver,
        );
      });

      expect(unobserved).toContain(projectsSection);
      expect(projectsSection.dataset.revealed).toBe('true');
      expect(lowerTwoCols[0].dataset.revealed).toBe('false');
      expect(lowerTwoCols[1].dataset.revealed).toBe('false');
      expect(footer.dataset.revealed).toBe('false');
      expect(scrollHint.classList.contains('is-visible')).toBe(true);

      act(() => {
        observerCallback!(
          [
            { isIntersecting: true, target: lowerTwoCols[0] } as unknown as IntersectionObserverEntry,
            { isIntersecting: true, target: lowerTwoCols[1] } as unknown as IntersectionObserverEntry,
            { isIntersecting: true, target: footer } as unknown as IntersectionObserverEntry,
          ],
          {} as IntersectionObserver,
        );
      });

      expect(scrollHint.classList.contains('is-visible')).toBe(false);
    } finally {
      globalThis.IntersectionObserver = originalIntersectionObserver;
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: originalMatchMedia,
      });
    }
  });
});
