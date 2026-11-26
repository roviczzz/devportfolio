// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ThemeToggle from './ThemeToggle';
import type { Theme } from '../utils/types';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

function renderToggle(theme: Theme, onToggleTheme: () => void) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root!.render(<ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />);
  });
  return host;
}

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

describe('ThemeToggle', () => {
  it('renders dark mode toggle with light mode label, blurs on click, and invokes onToggleTheme', () => {
    const onToggle = vi.fn();
    const el = renderToggle('dark', onToggle);

    const btn = el.querySelector<HTMLButtonElement>('button.fixed-theme-toggle');
    expect(btn).not.toBeNull();
    expect(btn!.getAttribute('aria-label')).toBe('Switch to light mode');
    expect(btn!.getAttribute('title')).toBe('Switch to light mode');

    act(() => {
      btn!.focus();
      expect(document.activeElement).toBe(btn);
      btn!.click();
    });
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(document.activeElement).not.toBe(btn);
  });

  it('renders light mode toggle with dark mode label', () => {
    const onToggle = vi.fn();
    const el = renderToggle('light', onToggle);

    const btn = el.querySelector<HTMLButtonElement>('button.fixed-theme-toggle');
    expect(btn).not.toBeNull();
    expect(btn!.getAttribute('aria-label')).toBe('Switch to dark mode');
    expect(btn!.getAttribute('title')).toBe('Switch to dark mode');
  });

  it('calculates button center coordinates and passes origin to onToggleTheme', () => {
    const onToggle = vi.fn();
    const el = renderToggle('dark', onToggle);

    const btn = el.querySelector<HTMLButtonElement>('button.fixed-theme-toggle')!;
    vi.spyOn(btn, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 50,
      width: 40,
      height: 40,
      right: 140,
      bottom: 90,
      x: 100,
      y: 50,
      toJSON: () => {},
    });

    act(() => {
      btn.click();
    });

    expect(onToggle).toHaveBeenCalledWith({ x: 120, y: 70 });
  });

  it('renders fixed wrapper and opens tooltip with action label on pointerover', () => {
    vi.useFakeTimers();
    const onToggle = vi.fn();
    const el = renderToggle('dark', onToggle);

    const wrap = el.querySelector<HTMLDivElement>('.fixed-theme-toggle-wrap');
    expect(wrap).not.toBeNull();

    const btn = el.querySelector<HTMLButtonElement>('button.fixed-theme-toggle')!;
    act(() => {
      btn.dispatchEvent(new MouseEvent('pointerover', { bubbles: true, clientX: 20 }));
      vi.runAllTimers();
    });

    const tooltip = el.querySelector<HTMLElement>('[role="tooltip"]');
    expect(tooltip).not.toBeNull();
    expect(tooltip!.textContent).toBe('Switch to light mode');
    vi.useRealTimers();
  });

  it('forwards inline entrance style to the fixed toggle wrapper', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root!.render(
        <ThemeToggle
          theme="dark"
          onToggleTheme={() => {}}
          style={{ opacity: 0, transform: 'translateY(20px)' }}
        />
      );
    });

    const wrap = host.querySelector<HTMLDivElement>('.fixed-theme-toggle-wrap');
    expect(wrap).not.toBeNull();
    expect(wrap!.style.opacity).toBe('0');
    expect(wrap!.style.transform).toBe('translateY(20px)');
  });
});
