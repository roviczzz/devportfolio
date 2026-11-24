// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

vi.mock('../../utils/supabase', () => ({
  supabase: {
    storage: {
      from: vi.fn(),
    },
  },
}));

import MultiImageUploader from './MultiImageUploader';

function createDragEvent(type: string) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', {
    value: {
      effectAllowed: '',
      dropEffect: '',
      setData: vi.fn(),
      getData: vi.fn(() => ''),
    },
  });
  return event;
}

describe('MultiImageUploader', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('reorders images on drag-and-drop without bubbling dragstart or drop to parent', () => {
    const onChange = vi.fn();
    const parentDragStart = vi.fn();
    const parentDrop = vi.fn();
    const images = ['https://example.com/1.png', 'https://example.com/2.png'];

    act(() => {
      root.render(
        <div onDragStart={parentDragStart} onDrop={parentDrop}>
          <MultiImageUploader images={images} onChange={onChange} />
        </div>
      );
    });

    const draggables = container.querySelectorAll<HTMLElement>('[draggable="true"]');
    expect(draggables).toHaveLength(2);

    const [firstItem, secondItem] = Array.from(draggables);

    act(() => {
      firstItem.dispatchEvent(createDragEvent('dragstart'));
    });

    act(() => {
      secondItem.dispatchEvent(createDragEvent('dragenter'));
      secondItem.dispatchEvent(createDragEvent('dragover'));
      secondItem.dispatchEvent(createDragEvent('drop'));
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith([
      'https://example.com/2.png',
      'https://example.com/1.png',
    ]);
    expect(parentDragStart).not.toHaveBeenCalled();
    expect(parentDrop).not.toHaveBeenCalled();
  });
});
