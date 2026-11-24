// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import TechItemBadge from './TechItemBadge';
import { TooltipGroup } from './ui/tooltip-group';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

function render(item: { name: string; icon_url: string | null }) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root!.render(<TechItemBadge item={item} />);
  });
  return host;
}

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

describe('TechItemBadge', () => {
  it('renders a logo-only glassmorphic tile when icon_url is present', () => {
    const el = render({
      name: 'React',
      icon_url: 'https://storage.example.com/portfolio-assets/tech-stack/react.webp',
    });

    const tile = el.querySelector<HTMLElement>('.tech-item.tech-item-logo');
    expect(tile).not.toBeNull();
    expect(tile!.getAttribute('aria-label')).toBe('React');
    expect(tile!.textContent).toBe('');

    const img = tile!.querySelector<HTMLImageElement>('img');
    expect(img).not.toBeNull();
    expect(img!.getAttribute('src')).toBe(
      'https://storage.example.com/portfolio-assets/tech-stack/react.webp'
    );
    expect(img!.getAttribute('alt')).toBe('React');
  });

  it('renders a standard text pill when icon_url is null or empty', () => {
    const elNull = render({ name: 'Openchamber', icon_url: null });
    const pillNull = elNull.querySelector<HTMLElement>('.tech-item');
    expect(pillNull).not.toBeNull();
    expect(pillNull!.classList.contains('tech-item-logo')).toBe(false);
    expect(pillNull!.textContent).toBe('Openchamber');
    expect(pillNull!.querySelector('img')).toBeNull();

    act(() => root?.unmount());
    host?.remove();

    const elEmpty = render({ name: 'Spec-Kit', icon_url: '   ' });
    const pillEmpty = elEmpty.querySelector<HTMLElement>('.tech-item');
    expect(pillEmpty).not.toBeNull();
    expect(pillEmpty!.classList.contains('tech-item-logo')).toBe(false);
    expect(pillEmpty!.textContent).toBe('Spec-Kit');
  });

  it('falls back to a text pill when the logo image fires onError', () => {
    const el = render({
      name: 'TypeScript',
      icon_url: 'https://storage.example.com/portfolio-assets/tech-stack/broken.webp',
    });

    const img = el.querySelector<HTMLImageElement>('img');
    expect(img).not.toBeNull();

    act(() => {
      img!.dispatchEvent(new Event('error'));
    });

    const fallbackPill = el.querySelector<HTMLElement>('.tech-item');
    expect(fallbackPill).not.toBeNull();
    expect(fallbackPill!.classList.contains('tech-item-logo')).toBe(false);
    expect(fallbackPill!.textContent).toBe('TypeScript');
    expect(fallbackPill!.querySelector('img')).toBeNull();
  });

  it('shows a tooltip with the item name when hovered inside TooltipGroup', () => {
    vi.useFakeTimers();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root!.render(
        <TooltipGroup openDelay={0}>
          <TechItemBadge
            item={{
              name: 'React',
              icon_url: 'https://storage.example.com/portfolio-assets/tech-stack/react.webp',
            }}
          />
        </TooltipGroup>
      );
    });

    const tile = host.querySelector<HTMLElement>('.tech-item.tech-item-logo')!;
    expect(host.querySelector('[role="tooltip"]')).toBeNull();

    act(() => {
      tile.dispatchEvent(new MouseEvent('pointerover', { bubbles: true, clientX: 20 }));
      vi.runAllTimers();
    });

    const tooltip = host.querySelector<HTMLElement>('[role="tooltip"]');
    expect(tooltip).not.toBeNull();
    expect(tooltip!.textContent).toBe('React');
    expect(tile.getAttribute('aria-describedby')).toContain(tooltip!.id);
    vi.useRealTimers();
  });
});
