// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { FocalPositionMap, Widget } from '../../utils/types';
import { ToastProvider } from '../../components/admin/ToastContext';
import AdminWidgets from './AdminWidgets';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mockState = vi.hoisted(() => ({
  widgets: [] as Widget[],
  updateCalls: [] as Array<{ payload: Record<string, unknown>; id: string }>,
}));

vi.mock('../../utils/supabase', () => ({
  supabase: {
    from: vi.fn((table: string) => {
      if (table !== 'widgets') throw new Error(`Unexpected table: ${table}`);
      return {
        select: () => ({
          order: async () => ({ data: mockState.widgets, error: null }),
        }),
        update: (payload: Record<string, unknown>) => ({
          eq: async (_col: string, id: string) => {
            mockState.updateCalls.push({ payload, id });
            mockState.widgets = mockState.widgets.map((w) =>
              w.id === id ? { ...w, ...payload } : w
            );
            return { error: null };
          },
        }),
        insert: async () => ({ error: null }),
        delete: () => ({ eq: async () => ({ error: null }) }),
      };
    }),
  },
}));

vi.mock('../../components/DeskCarousel', () => ({ default: () => <div data-testid="desk" /> }));
vi.mock('../../components/WidgetCarousel', () => ({ default: () => <div data-testid="interactives" /> }));
vi.mock('../../components/PhotoCarousel', () => ({ default: () => <div data-testid="photo" /> }));
vi.mock('../../components/GithubContributions', () => ({ default: () => <div data-testid="github" /> }));
vi.mock('../../components/ContactLinksWidget', () => ({ default: () => <div data-testid="contact" /> }));
vi.mock('../../components/admin/MultiImageUploader', () => ({
  default: ({
    images,
    onChange,
    positions,
    onAdjust,
  }: {
    images: string[];
    onChange: (urls: string[]) => void;
    positions?: FocalPositionMap;
    onAdjust?: (url: string) => void;
  }) => (
    <div data-testid="multi-image-uploader" data-positions={JSON.stringify(positions ?? {})}>
      {images.map((url) => (
        <div key={url}>
          {onAdjust && (
            <button type="button" data-testid={`adjust-${url}`} onClick={() => onAdjust(url)}>
              Adjust
            </button>
          )}
          <button
            type="button"
            data-testid={`remove-${url}`}
            onClick={() => onChange(images.filter((u) => u !== url))}
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  ),
}));
vi.mock('../../components/admin/PhotoPositionModal', () => ({
  default: ({
    src,
    aspectWidth,
    aspectHeight,
    onSave,
    onClose,
  }: {
    src: string;
    aspectWidth?: number;
    aspectHeight?: number;
    onSave: (x: number, y: number) => void;
    onClose: () => void;
  }) => (
    <div
      data-testid="photo-position-modal"
      data-src={src}
      data-aspect={`${aspectWidth}x${aspectHeight}`}
    >
      <button type="button" data-testid="save-position" onClick={() => { onSave(25, 75); onClose(); }}>
        Save Position
      </button>
    </div>
  ),
}));

let root: Root | null = null;
let host: HTMLElement | null = null;

async function renderAdminWidgets() {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => {
    root!.render(
      <ToastProvider>
        <AdminWidgets />
      </ToastProvider>
    );
  });
  return host;
}

beforeEach(() => {
  mockState.updateCalls = [];
  mockState.widgets = [
    {
      id: 'w1',
      name: 'My Desk',
      type: 'desk',
      config: {},
      is_enabled: true,
      sort_order: 0,
      created_at: '2026-01-01T00:00:00Z',
    },
    {
      id: 'w2',
      name: 'GitHub Activity',
      type: 'github',
      config: { showLabel: false },
      is_enabled: true,
      sort_order: 1,
      created_at: '2026-01-01T00:00:00Z',
    },
    {
      id: 'w3',
      name: 'Photo Gallery',
      type: 'photo',
      config: { showLabel: true },
      is_enabled: true,
      sort_order: 2,
      created_at: '2026-01-01T00:00:00Z',
    },
  ];
});

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

describe('AdminWidgets label toggle', () => {
  it('renders Label On / Label Off pills based on config.showLabel', async () => {
    const el = await renderAdminWidgets();
    const titles = Array.from(el.querySelectorAll('.admin-item-title')).map((n) => n.textContent);

    expect(titles[0]).toContain('My Desk');
    expect(titles[0]).toContain('Label On');
    expect(titles[1]).toContain('GitHub Activity');
    expect(titles[1]).toContain('Label Off');
    expect(titles[2]).toContain('Photo Gallery');
    expect(titles[2]).toContain('Label On');
  });

  it('toggles widgets.config.showLabel via Supabase when clicking the label pill', async () => {
    const el = await renderAdminWidgets();
    const firstLabelPill = Array.from(el.querySelectorAll('.admin-item-title span')).find(
      (s) => s.textContent === 'Label On'
    ) as HTMLElement | undefined;

    expect(firstLabelPill).toBeDefined();

    await act(async () => {
      firstLabelPill!.click();
    });

    expect(mockState.updateCalls).toEqual([
      {
        id: 'w1',
        payload: { config: { showLabel: false } },
      },
    ]);

    const updatedTitle = el.querySelector('.admin-item-title')?.textContent;
    expect(updatedTitle).toContain('Label Off');
  });

  it('hides widget-label in preview when showLabel is false and shows it when true or unset', async () => {
    const el = await renderAdminWidgets();
    const previewLabels = Array.from(el.querySelectorAll('p.widget-label')).map((p) => p.textContent);

    expect(previewLabels).toEqual(['My Desk', 'Photo Gallery']);
  });

  it('hides raw JSON config editor and raw pre config dump for all widgets', async () => {
    mockState.widgets.push({
      id: 'w4',
      name: 'Interactives',
      type: 'interactives',
      config: {
        gallery: ['https://example.com/g1.jpg'],
        galleryPositions: { 'https://example.com/g1.jpg': { x: 10, y: 20 } },
        slides: ['shuffle-gallery'],
      },
      is_enabled: true,
      sort_order: 3,
      created_at: '2026-01-01T00:00:00Z',
    });

    const el = await renderAdminWidgets();
    expect(el.querySelector('pre')).toBeNull();
    expect(el.textContent).not.toContain('Advanced: Raw JSON config');

    const editButtons = Array.from(el.querySelectorAll('button')).filter((b) => b.textContent === 'Edit');
    for (const btn of editButtons) {
      await act(async () => {
        btn.click();
      });
      expect(el.textContent).not.toContain('Advanced: Raw JSON config');
      expect(el.querySelector('textarea')).toBeNull();
    }
  });

  it('updates and prunes galleryPositions when editing an interactives widget', async () => {
    mockState.widgets = [
      {
        id: 'w4',
        name: 'Interactives',
        type: 'interactives',
        config: {
          gallery: ['https://example.com/g1.jpg', 'https://example.com/g2.jpg'],
          galleryPositions: {
            'https://example.com/g1.jpg': { x: 10, y: 20 },
            'https://example.com/g2.jpg': { x: 40, y: 60 },
          },
          slides: ['shuffle-gallery'],
          showLabel: false,
        },
        is_enabled: true,
        sort_order: 0,
        created_at: '2026-01-01T00:00:00Z',
      },
    ];

    const el = await renderAdminWidgets();
    const editBtn = Array.from(el.querySelectorAll('button')).find((b) => b.textContent === 'Edit') as HTMLButtonElement;
    await act(async () => {
      editBtn.click();
    });

    const adjustBtn = el.querySelector('[data-testid="adjust-https://example.com/g1.jpg"]') as HTMLButtonElement;
    await act(async () => {
      adjustBtn.click();
    });

    const modal = el.querySelector('[data-testid="photo-position-modal"]');
    expect(modal?.getAttribute('data-aspect')).toBe('1x1');

    const savePosBtn = el.querySelector('[data-testid="save-position"]') as HTMLButtonElement;
    await act(async () => {
      savePosBtn.click();
    });

    const removeBtn = el.querySelector('[data-testid="remove-https://example.com/g2.jpg"]') as HTMLButtonElement;
    await act(async () => {
      removeBtn.click();
    });

    const updateBtn = Array.from(el.querySelectorAll('button[type="submit"]')).find((b) => b.textContent === 'Update') as HTMLButtonElement;
    await act(async () => {
      updateBtn.click();
    });

    expect(mockState.updateCalls).toEqual([
      {
        id: 'w4',
        payload: {
          name: 'Interactives',
          type: 'interactives',
          config: {
            gallery: ['https://example.com/g1.jpg'],
            galleryPositions: {
              'https://example.com/g1.jpg': { x: 25, y: 75 },
            },
            slides: ['shuffle-gallery'],
            showLabel: false,
          },
        },
      },
    ]);
  });

  it('updates and prunes photoPositions when editing a photo widget', async () => {
    mockState.widgets = [
      {
        id: 'w3',
        name: 'Photo Gallery',
        type: 'photo',
        config: {
          photos: ['https://example.com/p1.jpg', 'https://example.com/p2.jpg'],
          photoPositions: {
            'https://example.com/p1.jpg': { x: 30, y: 40 },
            'https://example.com/p2.jpg': { x: 70, y: 80 },
          },
          showLabel: true,
        },
        is_enabled: true,
        sort_order: 0,
        created_at: '2026-01-01T00:00:00Z',
      },
    ];

    const el = await renderAdminWidgets();
    const editBtn = Array.from(el.querySelectorAll('button')).find((b) => b.textContent === 'Edit') as HTMLButtonElement;
    await act(async () => {
      editBtn.click();
    });

    expect(el.textContent).not.toContain('Photo Positions');

    const adjustBtn = el.querySelector('[data-testid="adjust-https://example.com/p1.jpg"]') as HTMLButtonElement;
    await act(async () => {
      adjustBtn.click();
    });

    const modal = el.querySelector('[data-testid="photo-position-modal"]');
    expect(modal?.getAttribute('data-aspect')).toBe('280x190');

    const savePosBtn = el.querySelector('[data-testid="save-position"]') as HTMLButtonElement;
    await act(async () => {
      savePosBtn.click();
    });

    const removeBtn = el.querySelector('[data-testid="remove-https://example.com/p2.jpg"]') as HTMLButtonElement;
    await act(async () => {
      removeBtn.click();
    });

    const updateBtn = Array.from(el.querySelectorAll('button[type="submit"]')).find((b) => b.textContent === 'Update') as HTMLButtonElement;
    await act(async () => {
      updateBtn.click();
    });

    expect(mockState.updateCalls).toEqual([
      {
        id: 'w3',
        payload: {
          name: 'Photo Gallery',
          type: 'photo',
          config: {
            photos: ['https://example.com/p1.jpg'],
            photoPositions: {
              'https://example.com/p1.jpg': { x: 25, y: 75 },
            },
            showLabel: true,
          },
        },
      },
    ]);
  });
});
