// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ContactLinksWidget from './ContactLinksWidget';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

function renderWidget(props: { email?: string; resumeUrl?: string } = {}) {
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
    expect(links.length).toBe(2);

    const contactLink = links[0];
    expect(contactLink.textContent).toContain('Contact Me');
    expect(contactLink.getAttribute('href')).toBe('mailto:rovic.rodriguez@proton.me');
  });

  it('renders Contact Me link with custom email and Resume link with target blank', () => {
    const el = renderWidget({
      email: 'custom@example.com',
      resumeUrl: 'https://example.com/resume.pdf',
    });
    const links = el.querySelectorAll<HTMLAnchorElement>('a.hero-link');
    expect(links.length).toBe(2);

    const contactLink = links[0];
    expect(contactLink.getAttribute('href')).toBe('mailto:custom@example.com');

    const resumeLink = links[1];
    expect(resumeLink.textContent).toContain('Resume');
    expect(resumeLink.getAttribute('href')).toBe('https://example.com/resume.pdf');
    expect(resumeLink.getAttribute('target')).toBe('_blank');
    expect(resumeLink.getAttribute('rel')).toBe('noreferrer');
  });
});
