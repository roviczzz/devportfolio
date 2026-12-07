// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ProjectModal, { type Project } from './ProjectModal';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

function mountModal(project: Project | null, onClose = vi.fn()) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root!.render(<ProjectModal project={project} onClose={onClose} />);
  });
  return { onClose };
}

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

describe('ProjectModal', () => {
  it('mounts the expanded lightbox image only after clicking the main image', () => {
    const project: Project = {
      id: 'p-lightbox',
      title: 'Lightbox Project',
      role: 'Developer',
      desc: 'Short',
      fullDesc: 'Full description',
      tags: ['React'],
      images: ['https://example.com/p-lightbox-main.png'],
    };

    mountModal(project);

    expect(document.body.querySelector('img[alt="Expanded"]')).toBeNull();

    const mainImg = document.body.querySelector<HTMLImageElement>('img.modal-img-main');
    expect(mainImg).not.toBeNull();

    act(() => {
      mainImg!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    const expandedImg = document.body.querySelector<HTMLImageElement>('img[alt="Expanded"]');
    expect(expandedImg).not.toBeNull();
    expect(expandedImg!.getAttribute('src')).toBe('https://example.com/p-lightbox-main.png');

    act(() => {
      expandedImg!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(document.body.querySelector('img[alt="Expanded"]')).toBeNull();
  });

  it('defers thumbnail img elements until the main image loads and remembers loaded images on reopen', () => {
    const project: Project = {
      id: 'p-defer',
      title: 'Deferred Gallery',
      role: 'Developer',
      desc: 'Short',
      fullDesc: 'Full description',
      tags: ['TS'],
      images: [
        'https://example.com/p-defer-1.png',
        'https://example.com/p-defer-2.png',
        'https://example.com/p-defer-3.png',
      ],
    };

    mountModal(project);

    expect(document.body.querySelectorAll('.modal-thumb-wrapper')).toHaveLength(2);
    expect(document.body.querySelectorAll('img.modal-img-sub')).toHaveLength(0);
    expect(document.body.querySelector('.modal-img-main-wrap svg')).not.toBeNull();

    const mainImg = document.body.querySelector<HTMLImageElement>('img.modal-img-main');
    act(() => {
      mainImg!.dispatchEvent(new Event('load'));
    });

    expect(document.body.querySelector('.modal-img-main-wrap svg')).toBeNull();
    expect(document.body.querySelectorAll('img.modal-img-sub')).toHaveLength(2);

    act(() => root?.unmount());
    host?.remove();

    mountModal(project);
    expect(document.body.querySelector('.modal-img-main-wrap svg')).toBeNull();
    expect(document.body.querySelectorAll('img.modal-img-sub')).toHaveLength(2);
  });
});
