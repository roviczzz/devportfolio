// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import DeskCarousel from './DeskCarousel';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('../utils/images', () => ({
  getOptimizedUrl: (url: string) => `${url}?opt=1`,
}));

let root: Root | null = null;
let host: HTMLElement | null = null;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

describe('DeskCarousel pagination integration', () => {
  it('renders morphing page dots when items span multiple slides', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(
        <DeskCarousel
          images={[
            'https://example.com/1.png',
            'https://example.com/2.png',
            'https://example.com/3.png',
            'https://example.com/4.png',
          ]}
        />
      );
    });

    const dots = host.querySelectorAll('.desk-dots div[role="button"]');
    expect(dots).toHaveLength(2);
    expect(dots[0].getAttribute('aria-current')).toBe('page');
  });
});
