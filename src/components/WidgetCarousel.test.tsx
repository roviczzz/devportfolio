// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import WidgetCarousel from './WidgetCarousel';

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

describe('WidgetCarousel ShuffleGallery focal positions', () => {
  it('applies galleryPositions as objectPosition on gallery items and defaults unset items to 50% 50%', async () => {
    const img1 = 'https://example.com/one.jpg';
    const img2 = 'https://example.com/two.jpg';

    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(
        <WidgetCarousel
          slides={['shuffle-gallery']}
          galleryImages={[img1, img2]}
          galleryPositions={{ [img1]: { x: 15, y: 85 } }}
        />
      );
    });

    const items = Array.from(host.querySelectorAll<HTMLImageElement>('img.wc-gallery-item'));
    expect(items).toHaveLength(2);
    expect(items[0].style.objectPosition).toBe('15% 85%');
    expect(items[1].style.objectPosition).toBe('50% 50%');
  });

  it('changes active slide when clicking pagination dots with real mouse detail', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(
        <WidgetCarousel
          slides={['typing-test', 'sliding-puzzle', 'shuffle-gallery']}
        />
      );
    });

    const dots = host.querySelectorAll<HTMLElement>('.wc-dots div[role="button"]');
    expect(dots).toHaveLength(3);
    expect(dots[0].getAttribute('aria-current')).toBe('page');

    await act(async () => {
      dots[1].dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
      dots[1].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
    });

    expect(dots[1].getAttribute('aria-current')).toBe('page');
  });
});
