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
  it('renders dark mode label and checked switch, blurs on click, and invokes onToggleTheme', () => {
    const onToggle = vi.fn();
    const el = renderToggle('dark', onToggle);

    const row = el.querySelector<HTMLDivElement>('.theme-toggle-row');
    expect(row).not.toBeNull();
    expect(row!.textContent).toContain('Toggle Theme');

    const btn = el.querySelector<HTMLButtonElement>('button.theme-switch');
    expect(btn).not.toBeNull();
    expect(btn!.getAttribute('role')).toBe('switch');
    expect(btn!.getAttribute('aria-checked')).toBe('true');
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

  it('renders light mode label and unchecked switch', () => {
    const onToggle = vi.fn();
    const el = renderToggle('light', onToggle);

    const row = el.querySelector<HTMLDivElement>('.theme-toggle-row');
    expect(row).not.toBeNull();
    expect(row!.textContent).toContain('Toggle Theme');

    const btn = el.querySelector<HTMLButtonElement>('button.theme-switch');
    expect(btn).not.toBeNull();
    expect(btn!.getAttribute('role')).toBe('switch');
    expect(btn!.getAttribute('aria-checked')).toBe('false');
    expect(btn!.getAttribute('aria-label')).toBe('Switch to dark mode');
    expect(btn!.getAttribute('title')).toBe('Switch to dark mode');
  });

  it('calculates slider center coordinates and passes origin to onToggleTheme', () => {
    const onToggle = vi.fn();
    const el = renderToggle('dark', onToggle);

    const btn = el.querySelector<HTMLButtonElement>('button.theme-switch')!;
    vi.spyOn(btn, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 50,
      width: 38,
      height: 22,
      right: 138,
      bottom: 72,
      x: 100,
      y: 50,
      toJSON: () => {},
    });

    act(() => {
      btn.click();
    });

    expect(onToggle).toHaveBeenCalledWith({ x: 119, y: 61 });
  });

  it('forwards inline style to the theme toggle row', () => {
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

    const row = host.querySelector<HTMLDivElement>('.theme-toggle-row');
    expect(row).not.toBeNull();
    expect(row!.style.opacity).toBe('0');
    expect(row!.style.transform).toBe('translateY(20px)');
  });
});
