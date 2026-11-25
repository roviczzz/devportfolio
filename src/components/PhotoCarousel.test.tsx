// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import PhotoCarousel from './PhotoCarousel';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

describe('PhotoCarousel pagination integration', () => {
  it('renders morphing page dots for photos', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(
        <PhotoCarousel
          photos={[
            'https://example.com/p1.webp',
            'https://example.com/p2.webp',
            'https://example.com/p3.webp',
          ]}
        />
      );
    });

    const dots = host.querySelectorAll('.photo-dots div[role="button"]');
    expect(dots).toHaveLength(3);
    expect(dots[0].getAttribute('aria-current')).toBe('page');
  });

  it('advances active photo when clicking pagination dots and arrows with real mouse detail', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(
        <PhotoCarousel
          photos={[
            'https://example.com/p1.webp',
            'https://example.com/p2.webp',
            'https://example.com/p3.webp',
          ]}
        />
      );
    });

    const dots = host.querySelectorAll<HTMLElement>('.photo-dots div[role="button"]');
    const nextArrow = host.querySelector<HTMLElement>('.photo-dots svg[aria-label="Next page"]');

    await act(async () => {
      dots[2].dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
      dots[2].dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      dots[2].dispatchEvent(new MouseEvent('pointerup', { bubbles: true, cancelable: true }));
      dots[2].dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
      dots[2].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
    });

    expect(dots[2].getAttribute('aria-current')).toBe('page');

    const prevArrow = host.querySelector<HTMLElement>('.photo-dots svg[aria-label="Previous page"]');
    await act(async () => {
      prevArrow!.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
      prevArrow!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
    });

    expect(dots[1].getAttribute('aria-current')).toBe('page');

    await act(async () => {
      nextArrow!.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
      nextArrow!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
    });

    expect(dots[2].getAttribute('aria-current')).toBe('page');
  });
});
