// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import BannerPositionModal from './BannerPositionModal';
import {
  clampCoordinate,
  clampZoom,
  getCoverImageStyle,
  BANNER_ASPECT_W,
  BANNER_ASPECT_H,
  MIN_ZOOM,
  MAX_ZOOM,
} from './bannerPositionHelpers';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

describe('BannerPositionModal helpers', () => {
  it('has aspect ratio constants matching project card banner', () => {
    expect(BANNER_ASPECT_W).toBe(380);
    expect(BANNER_ASPECT_H).toBe(140);
    expect(BANNER_ASPECT_W / BANNER_ASPECT_H).toBeCloseTo(2.714, 2);
  });

  it('clamps coordinates below 0 to 0', () => {
    expect(clampCoordinate(-10)).toBe(0);
    expect(clampCoordinate(-0.5)).toBe(0);
  });

  it('clamps coordinates above 100 to 100', () => {
    expect(clampCoordinate(105)).toBe(100);
    expect(clampCoordinate(250)).toBe(100);
  });

  it('rounds floating point coordinates to nearest integer', () => {
    expect(clampCoordinate(34.2)).toBe(34);
    expect(clampCoordinate(34.8)).toBe(35);
    expect(clampCoordinate(50)).toBe(50);
  });

  it('clamps zoom to [MIN_ZOOM, MAX_ZOOM] and rounds to 2 decimals', () => {
    expect(clampZoom(0.2)).toBe(MIN_ZOOM);
    expect(clampZoom(5)).toBe(MAX_ZOOM);
    expect(clampZoom(1.236)).toBe(1.24);
    expect(clampZoom(1)).toBe(1);
  });

  it('builds cover image style with objectPosition and omits transform at 1x zoom', () => {
    expect(getCoverImageStyle(null)).toEqual({ objectPosition: '50% 50%' });
    expect(getCoverImageStyle({ x: 20, y: 80, zoom: 1 })).toEqual({ objectPosition: '20% 80%' });
    expect(getCoverImageStyle({ x: 30, y: 70, zoom: 1.5 })).toEqual({
      objectPosition: '30% 70%',
      transform: 'scale(1.5)',
      transformOrigin: '30% 70%',
    });
  });
});

describe('BannerPositionModal component', () => {
  it('renders via portal into document.body, updates zoom via slider, and passes zoom to onSave', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    const onSave = vi.fn();
    const onClose = vi.fn();

    act(() => {
      root!.render(
        <BannerPositionModal
          src="https://example.com/cover.png"
          initialX={40}
          initialY={60}
          initialZoom={1.25}
          onSave={onSave}
          onClose={onClose}
        />
      );
    });

    expect(host.children).toHaveLength(0);
    const slider = document.body.querySelector<HTMLInputElement>('input[aria-label="Zoom"]');
    expect(slider).not.toBeNull();
    expect(slider!.value).toBe('1.25');

    const img = document.body.querySelector<HTMLImageElement>('img[alt="Cover preview adjustment"]');
    expect(img).not.toBeNull();
    expect(img!.style.transform).toBe('scale(1.25)');
    expect(img!.style.transformOrigin).toBe('40% 60%');

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setter.call(slider, '2.1');
      slider!.dispatchEvent(new Event('input', { bubbles: true }));
      slider!.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(img!.style.transform).toBe('scale(2.1)');

    const applyBtn = Array.from(document.body.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Apply Position')
    );
    expect(applyBtn).toBeDefined();

    act(() => {
      applyBtn!.click();
    });

    expect(onSave).toHaveBeenCalledWith(40, 60, 2.1);
    expect(onClose).toHaveBeenCalled();
  });
});
