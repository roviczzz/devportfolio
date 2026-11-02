/**
 * Checks whether an element is an interactive form control or action element
 * that should never initiate a card reorder drag.
 */
export function isInteractiveElement(target: EventTarget | null): boolean {
  if (!target || !(target instanceof Element)) {
    return false;
  }
  return Boolean(
    target.closest('input, textarea, select, button, [contenteditable="true"]')
  );
}

/**
 * Checks whether a drag event originated from a designated drag handle element.
 */
export function isDragHandle(target: EventTarget | null): boolean {
  if (!target || !(target instanceof Element)) {
    return false;
  }
  return Boolean(target.closest('[data-drag-handle]'));
}

/**
 * Guards a dragstart event, allowing card drag in normal mode while
 * suppressing drag when initiated on interactive form controls, inputs, or buttons.
 * Returns true if allowed, or false if prevented.
 */
export function guardDragStart(e: { target: EventTarget | null; preventDefault: () => void }): boolean {
  if (isInteractiveElement(e.target)) {
    e.preventDefault();
    return false;
  }
  return true;
}
