import { describe, it, expect, vi } from 'vitest';
import { isDragHandle, isInteractiveElement, guardDragStart } from './drag';

describe('drag guard utilities', () => {
  it('returns true when target is a drag handle', () => {
    const handle = document.createElement('span');
    handle.setAttribute('data-drag-handle', 'true');
    expect(isDragHandle(handle)).toBe(true);
  });

  it('returns true when target is nested inside a drag handle', () => {
    const handle = document.createElement('span');
    handle.setAttribute('data-drag-handle', 'true');
    const icon = document.createElement('svg');
    const path = document.createElement('path');
    icon.appendChild(path);
    handle.appendChild(icon);
    document.body.appendChild(handle);

    expect(isDragHandle(path)).toBe(true);
    expect(isDragHandle(icon)).toBe(true);

    document.body.removeChild(handle);
  });

  it('identifies interactive elements correctly', () => {
    const input = document.createElement('input');
    const textarea = document.createElement('textarea');
    const select = document.createElement('select');
    const button = document.createElement('button');
    const iconInButton = document.createElement('i');
    button.appendChild(iconInButton);

    const cardDiv = document.createElement('div');
    const textSpan = document.createElement('span');

    expect(isInteractiveElement(input)).toBe(true);
    expect(isInteractiveElement(textarea)).toBe(true);
    expect(isInteractiveElement(select)).toBe(true);
    expect(isInteractiveElement(button)).toBe(true);
    expect(isInteractiveElement(iconInButton)).toBe(true);

    expect(isInteractiveElement(cardDiv)).toBe(false);
    expect(isInteractiveElement(textSpan)).toBe(false);
    expect(isInteractiveElement(null)).toBe(false);
  });

  it('calls preventDefault when guardDragStart encounters an input, textarea, or button', () => {
    const input = document.createElement('input');
    const button = document.createElement('button');
    const preventDefaultInput = vi.fn();
    const preventDefaultBtn = vi.fn();

    expect(guardDragStart({ target: input, preventDefault: preventDefaultInput })).toBe(false);
    expect(preventDefaultInput).toHaveBeenCalledTimes(1);

    expect(guardDragStart({ target: button, preventDefault: preventDefaultBtn })).toBe(false);
    expect(preventDefaultBtn).toHaveBeenCalledTimes(1);
  });

  it('allows dragging when guardDragStart encounters card elements or drag handle', () => {
    const cardDiv = document.createElement('div');
    const handle = document.createElement('span');
    handle.setAttribute('data-drag-handle', 'true');
    const preventDefaultCard = vi.fn();
    const preventDefaultHandle = vi.fn();

    expect(guardDragStart({ target: cardDiv, preventDefault: preventDefaultCard })).toBe(true);
    expect(preventDefaultCard).not.toHaveBeenCalled();

    expect(guardDragStart({ target: handle, preventDefault: preventDefaultHandle })).toBe(true);
    expect(preventDefaultHandle).not.toHaveBeenCalled();
  });
});
