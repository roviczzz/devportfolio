// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ThemeToggle from './ThemeToggle';
import type { Theme } from '../utils/types';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

function renderToggle(theme: Theme, onToggle: () => void) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root!.render(<ThemeToggle theme={theme} onToggle={onToggle} />);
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
  it('renders switch to light mode action when theme is dark and invokes onToggle on click', () => {
    const onToggle = vi.fn();
    const el = renderToggle('dark', onToggle);

    const btn = el.querySelector<HTMLButtonElement>('button.theme-toggle-btn');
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

  it('renders switch to dark mode action when theme is light', () => {
    const onToggle = vi.fn();
    const el = renderToggle('light', onToggle);

    const btn = el.querySelector<HTMLButtonElement>('button.theme-toggle-btn');
    expect(btn).not.toBeNull();
    expect(btn!.getAttribute('aria-label')).toBe('Switch to dark mode');
    expect(btn!.getAttribute('title')).toBe('Switch to dark mode');
  });
});
