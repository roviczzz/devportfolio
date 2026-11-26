// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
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

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
  pendingResolvers = [];
});

describe('Home theme toggle load sync', () => {
  it('keeps ThemeToggle hidden with the same spring entrance style as landing-page until site components finish loading', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(<Home />);
    });

    const toggleWrap = host.querySelector<HTMLElement>('.fixed-theme-toggle-wrap');
    const landingPage = host.querySelector<HTMLElement>('.landing-page');

    expect(toggleWrap).not.toBeNull();
    expect(landingPage).not.toBeNull();
    expect(landingPage!.style.opacity).toBe('0');
    expect(toggleWrap!.style.opacity).toBe('0');
    expect(toggleWrap!.style.transform).toBe(landingPage!.style.transform);
  });
});
