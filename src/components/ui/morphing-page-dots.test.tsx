// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import MorphingPageDots from './morphing-page-dots';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

describe('MorphingPageDots component', () => {
  it('renders total number of dots and arrows', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(<MorphingPageDots total={4} initialPage={1} />);
    });

    const dots = host.querySelectorAll('div[role="button"]');
    expect(dots).toHaveLength(4);
    expect(dots[1].getAttribute('aria-current')).toBe('page');
    expect(dots[0].getAttribute('aria-current')).toBeNull();

    const prevBtn = host.querySelector('svg[aria-label="Previous page"]');
    const nextBtn = host.querySelector('svg[aria-label="Next page"]');
    expect(prevBtn).not.toBeNull();
    expect(nextBtn).not.toBeNull();
  });

  it('triggers onChange and updates page when clicking dots', async () => {
    const handleChange = vi.fn();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(<MorphingPageDots total={3} activeIndex={0} onChange={handleChange} />);
    });

    const dots = host.querySelectorAll('div[role="button"]');
    await act(async () => {
      dots[2].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(handleChange).toHaveBeenCalledWith(2);
  });

  it('disables previous arrow on first page and advances on next arrow click', async () => {
    const handleChange = vi.fn();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(<MorphingPageDots total={3} initialPage={0} onChange={handleChange} />);
    });

    const prevBtn = host.querySelector('svg[aria-label="Previous page"]');
    const nextBtn = host.querySelector('svg[aria-label="Next page"]');

    expect(prevBtn?.classList.contains('pointer-events-none')).toBe(true);

    await act(async () => {
      nextBtn?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(handleChange).toHaveBeenCalledWith(1);
  });

  it('hides arrows when showArrows is false', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(<MorphingPageDots total={3} showArrows={false} />);
    });

    const prevBtn = host.querySelector('svg[aria-label="Previous page"]');
    const nextBtn = host.querySelector('svg[aria-label="Next page"]');
    expect(prevBtn).toBeNull();
    expect(nextBtn).toBeNull();
  });

  it('renders with compact size sm', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(<MorphingPageDots total={3} size="sm" />);
    });

    const dots = host.querySelectorAll('div[role="button"]');
    expect(dots).toHaveLength(3);
  });

  it('does not make dots or arrows focusable via tabIndex', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(<MorphingPageDots total={3} initialPage={1} />);
    });

    const dots = host.querySelectorAll('div[role="button"]');
    const prevBtn = host.querySelector('svg[aria-label="Previous page"]');
    const nextBtn = host.querySelector('svg[aria-label="Next page"]');

    dots.forEach((dot) => {
      expect(dot.getAttribute('tabindex')).toBeNull();
    });
    expect(prevBtn?.getAttribute('tabindex')).toBeNull();
    expect(nextBtn?.getAttribute('tabindex')).toBeNull();
  });
});
