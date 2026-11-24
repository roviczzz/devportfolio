// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { act, StrictMode, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import cmdk, { filterItems, getItemIndex } from 'react-cmdk';
import ProjectPreviewCard from './ProjectPreviewCard';
import { resolvePreviewProject } from '../utils/preview';
import type { Project } from './ProjectModal';

const CommandPalette = (cmdk as any).default || cmdk; // eslint-disable-line @typescript-eslint/no-explicit-any

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const make = (id: string, over: Partial<Project> = {}): Project => ({
  id,
  title: `Title ${id}`,
  role: `Role ${id}`,
  desc: `Desc ${id}`,
  fullDesc: '',
  tags: ['React', 'TS'],
  images: ['https://example.com/a.png'],
  ...over,
});

let root: Root | null = null;
let host: HTMLElement | null = null;

function render(project: Project | null, strict = false) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  rerender(project, strict);
  return host;
}

function rerender(project: Project | null, strict = false) {
  const node = <ProjectPreviewCard project={project} />;
  act(() => root!.render(strict ? <StrictMode>{node}</StrictMode> : node));
}

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
  vi.unstubAllGlobals();
});

describe('resolvePreviewProject', () => {
  const list = [make('a'), make('b'), make('c')];

  it('follows the active index (arrow keys or hover)', () => {
    expect(resolvePreviewProject(list, 0)?.id).toBe('a');
    expect(resolvePreviewProject(list, 2)?.id).toBe('c');
  });

  it('hover overrides the keyboard selection and keys continue from it', () => {
    let selected = 0;
    selected = 1; // arrow down
    expect(resolvePreviewProject(list, selected)?.id).toBe('b');
    selected = 2; // hover item c
    expect(resolvePreviewProject(list, selected)?.id).toBe('c');
    selected -= 1; // arrow up continues from hovered item
    expect(resolvePreviewProject(list, selected)?.id).toBe('b');
  });

  it('clamps out-of-range index to first project when list is non-empty and returns null only when empty', () => {
    expect(resolvePreviewProject(list, 9)?.id).toBe('a');
    expect(resolvePreviewProject([], 0)).toBeNull();
  });
});

describe('ProjectPreviewCard', () => {
  it('renders title, description, tags and cover', () => {
    const el = render(make('a'));
    expect(el.textContent).toContain('Title a');
    expect(el.textContent).toContain('Desc a');
    expect(el.textContent).toContain('React');
    expect(el.querySelector('img')).not.toBeNull();
  });

  it('renders without a thumbnail when the project has no images', () => {
    const el = render(make('a', { images: [] }));
    expect(el.querySelector('img')).toBeNull();
    expect(el.textContent).toContain('Title a');
  });

  it('applies cover_position objectPosition, scale, and transformOrigin when zoomed', () => {
    const el = render(make('a', { cover_position: { x: 25, y: 75, zoom: 1.75 } }));
    const img = el.querySelector<HTMLImageElement>('img.cmdk-preview-cover');
    expect(img).not.toBeNull();
    expect(img!.style.objectPosition).toBe('25% 75%');
    expect(img!.style.transform).toBe('scale(1.75)');
    expect(img!.style.transformOrigin).toBe('25% 75%');
  });

  it('renders immediately when reduced motion is preferred', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q }));
    const el = render(make('a'));
    const card = el.querySelector<HTMLElement>('[data-testid="project-preview-card"]');
    expect(card).not.toBeNull();
    expect(card!.style.opacity).toBe('1');
    expect(card!.style.transform).toContain('0px');
  });

  it('never goes blank on initial StrictMode render, when switching projects, or when the list empties and refills', () => {
    const el = render(make('a'), true);
    expect(el.querySelector('[data-testid="project-preview-card"]')).not.toBeNull();
    expect(el.textContent).toContain('Title a');
    rerender(make('b'), true);
    expect(el.textContent).toContain('Title b');
    rerender(make('c'), true);
    rerender(make('a'), true);
    expect(el.textContent).toContain('Title a');
    rerender(null, true);
    expect(el.querySelector('[data-testid="project-preview-card"]')).toBeNull();
    rerender(make('b'), true);
    expect(el.textContent).toContain('Title b');
  });
});

describe('Projects command palette integration', () => {
  function PaletteHarness({ projects }: { projects: Project[] }) {
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState(0);
    const filtered = filterItems(
      [
        {
          heading: 'Projects',
          id: 'projects',
          items: projects.map((p) => ({
            id: p.id,
            children: (
              <div className="cmdk-custom-item cmdk-project-item">
                <div className="cmdk-project-item-text">
                  <span className="cmdk-custom-item-title">{p.title}</span>
                  <span className="cmdk-custom-item-subtitle">{p.desc}</span>
                </div>
                <span className="cmdk-view-label">View Project</span>
              </div>
            ),
            keywords: [p.title, p.role],
            label: 'View',
          })),
        },
      ],
      search
    );
    const visible = (filtered[0]?.items ?? [])
      .map((item) => projects.find((p) => p.id === item.id))
      .filter((p): p is Project => !!p);
    const preview = resolvePreviewProject(visible, selected);

    return (
      <CommandPalette
        isOpen={true}
        page="projects"
        search={search}
        onChangeSearch={(v: string) => {
          setSearch(v);
          setSelected(0);
        }}
        onChangeOpen={() => {}}
        selected={selected}
        onChangeSelected={setSelected}
      >
        <CommandPalette.Page id="projects">
          <div className="cmdk-projects-page">
            <ProjectPreviewCard project={preview} />
            {filtered.length > 0 && (
              <h4 className="cmdk-projects-heading px-3.5 text-gray-500 text-sm font-medium">
                Projects
              </h4>
            )}
            <div className="cmdk-projects-list-scroll" data-testid="cmdk-projects-list-scroll">
              {filtered.map((list) => (
                <CommandPalette.List key={list.id}>
                  {list.items.map(({ id, ...rest }) => {
                    const index = getItemIndex(filtered, id);
                    return (
                      <CommandPalette.ListItem
                        key={id}
                        index={index}
                        showType={false}
                        onMouseEnter={() => { if (index !== selected) setSelected(index); }}
                        onMouseMove={() => { if (index !== selected) setSelected(index); }}
                        {...rest}
                      />
                    );
                  })}
                </CommandPalette.List>
              ))}
            </div>
          </div>
        </CommandPalette.Page>
      </CommandPalette>
    );
  }

  it('shows short description and "View Project" label without "Action", pins preview outside list scroll, and syncs hover + arrow keys', async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const list = [make('a'), make('b'), make('c')];
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => { root!.render(<PaletteHarness projects={list} />); });

    const items = Array.from(document.body.querySelectorAll<HTMLElement>('.command-palette-list-item'));
    expect(items).toHaveLength(3);
    expect(items[0].textContent).toContain('Desc a');
    expect(items[0].textContent).not.toContain('Role a');
    expect(items[0].textContent).toContain('View Project');
    expect(items[0].textContent).not.toContain('Action');

    const slot = document.body.querySelector('.cmdk-preview-slot');
    const heading = document.body.querySelector('.cmdk-projects-heading');
    const scrollBox = document.body.querySelector('[data-testid="cmdk-projects-list-scroll"]');
    expect(slot).not.toBeNull();
    expect(heading?.textContent).toBe('Projects');
    expect(scrollBox).not.toBeNull();
    expect(scrollBox!.contains(slot)).toBe(false);
    expect(scrollBox!.contains(heading)).toBe(false);

    const previewTitle = () => document.body.querySelector('.cmdk-preview-title')?.textContent;
    expect(previewTitle()).toBe('Title a');

    // Hover item c (index 2) -> becomes active and overrides selection
    act(() => {
      items[2].dispatchEvent(new MouseEvent('mousemove', { bubbles: true }));
    });
    expect(previewTitle()).toBe('Title c');
    expect(items[2].className).toContain('bg-gray-200/50');

    // ArrowUp continues from hovered item c (index 2) -> moves to item b (index 1)
    act(() => {
      items[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    });
    expect(previewTitle()).toBe('Title b');
    expect(items[1].className).toContain('bg-gray-200/50');
  });
});
