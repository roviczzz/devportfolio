// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ContactLinksWidget from './ContactLinksWidget';
import type { Theme } from '../utils/types';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

function renderWidget(theme: Theme, onToggleTheme: () => void) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root!.render(<ContactLinksWidget theme={theme} onToggleTheme={onToggleTheme} />);
  });
  return host;
}

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

describe('ContactLinksWidget theme toggle', () => {
  it('renders Toggle Theme row when theme is dark, blurs on click, and invokes onToggleTheme', () => {
    const onToggle = vi.fn();
    const el = renderWidget('dark', onToggle);

    const btn = el.querySelector<HTMLButtonElement>('button.theme-toggle-btn');
    expect(btn).not.toBeNull();
    expect(btn!.getAttribute('aria-label')).toBe('Switch to light mode');
    expect(btn!.textContent).toContain('Toggle Theme');

    act(() => {
      btn!.focus();
      expect(document.activeElement).toBe(btn);
      btn!.click();
    });
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(document.activeElement).not.toBe(btn);
  });

  it('renders Toggle Theme row when theme is light', () => {
    const onToggle = vi.fn();
    const el = renderWidget('light', onToggle);

    const btn = el.querySelector<HTMLButtonElement>('button.theme-toggle-btn');
    expect(btn).not.toBeNull();
    expect(btn!.getAttribute('aria-label')).toBe('Switch to dark mode');
    expect(btn!.textContent).toContain('Toggle Theme');
  });
});
