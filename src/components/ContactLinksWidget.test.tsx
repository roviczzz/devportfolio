// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ContactLinksWidget from './ContactLinksWidget';
import type { Theme, TransitionOrigin } from '../utils/types';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

function renderWidget(
  props: {
    email?: string;
    resumeUrl?: string;
    theme?: Theme;
    onToggleTheme?: (origin?: TransitionOrigin) => void;
  } = {}
) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root!.render(<ContactLinksWidget {...props} />);
  });
  return host;
}

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

describe('ContactLinksWidget', () => {
  it('renders Contact Me link with default email when none provided', () => {
    const el = renderWidget();
    const links = el.querySelectorAll<HTMLAnchorElement>('a.hero-link');
    expect(links.length).toBe(3);

    const contactLink = links[0];
    expect(contactLink.textContent).toContain('Contact Me');
    expect(contactLink.getAttribute('href')).toBe('mailto:rovic.rodriguez@proton.me');
  });

  it('renders Contact Me link with custom email, Resume link, and Blog link with target blank', () => {
    const el = renderWidget({
      email: 'custom@example.com',
      resumeUrl: 'https://example.com/resume.pdf',
    });
    const links = el.querySelectorAll<HTMLAnchorElement>('a.hero-link');
    expect(links.length).toBe(3);

    const contactLink = links[0];
    expect(contactLink.getAttribute('href')).toBe('mailto:custom@example.com');

    const resumeLink = links[1];
    expect(resumeLink.textContent).toContain('Resume');
    expect(resumeLink.getAttribute('href')).toBe('https://example.com/resume.pdf');
    expect(resumeLink.getAttribute('target')).toBe('_blank');
    expect(resumeLink.getAttribute('rel')).toBe('noreferrer');

    const blogLink = links[2];
    expect(blogLink.textContent).toContain('Blog');
    expect(blogLink.getAttribute('href')).toBe('https://simplyblogged.onrender.com/');
    expect(blogLink.getAttribute('target')).toBe('_blank');
    expect(blogLink.getAttribute('rel')).toBe('noreferrer');
  });

  it('renders leading icons before Contact Me, Resume, and Blog labels with trailing arrows', () => {
    const el = renderWidget({ resumeUrl: 'https://example.com/resume.pdf' });
    const links = el.querySelectorAll<HTMLAnchorElement>('a.hero-link');
    expect(links.length).toBe(3);

    const expectedLabels = ['Contact Me', 'Resume', 'Blog'];
    links.forEach((link, index) => {
      const label = link.querySelector<HTMLSpanElement>(':scope > span.hero-link-label');
      expect(label).not.toBeNull();
      expect(label!.firstElementChild?.tagName.toLowerCase()).toBe('svg');
      expect(label!.textContent).toBe(expectedLabels[index]);

      const trailingIcon = link.querySelector<SVGSVGElement>(':scope > svg');
      expect(trailingIcon).not.toBeNull();
    });
  });

  it('renders Blog below Resume and theme toggle row below Blog with slider center origin on click', () => {
    const onToggleTheme = vi.fn();
    const el = renderWidget({
      resumeUrl: 'https://example.com/resume.pdf',
      theme: 'dark',
      onToggleTheme,
    });

    const children = Array.from(el.children);
    expect(children.length).toBe(4);
    expect(children[1].textContent).toContain('Resume');
    expect(children[2].textContent).toContain('Blog');
    expect(children[2].getAttribute('href')).toBe('https://simplyblogged.onrender.com/');
    expect(children[3].classList.contains('theme-toggle-row')).toBe(true);
    expect(children[3].textContent).toContain('Toggle Theme');

    const slider = children[3].querySelector<HTMLButtonElement>('button.theme-switch')!;
    expect(slider).not.toBeNull();
    vi.spyOn(slider, 'getBoundingClientRect').mockReturnValue({
      left: 200,
      top: 100,
      width: 38,
      height: 22,
      right: 238,
      bottom: 122,
      x: 200,
      y: 100,
      toJSON: () => {},
    });

    act(() => {
      slider.click();
    });

    expect(onToggleTheme).toHaveBeenCalledWith({ x: 219, y: 111 });
  });
});
