import { describe, it, expect } from 'vitest';
import { shouldShowWidgetLabel, prunePositions } from './widgets';

describe('shouldShowWidgetLabel', () => {
  it('returns true when config is undefined', () => {
    expect(shouldShowWidgetLabel({ config: undefined as unknown as Record<string, unknown> })).toBe(true);
  });

  it('returns true when config is empty', () => {
    expect(shouldShowWidgetLabel({ config: {} })).toBe(true);
  });

  it('returns true when showLabel is true', () => {
    expect(shouldShowWidgetLabel({ config: { showLabel: true } })).toBe(true);
  });

  it('returns false when showLabel is false', () => {
    expect(shouldShowWidgetLabel({ config: { showLabel: false } })).toBe(false);
  });
});

describe('prunePositions', () => {
  it('returns an empty object when positions is undefined', () => {
    expect(prunePositions(['https://example.com/a.jpg'])).toEqual({});
  });

  it('keeps only keys present in urls', () => {
    const positions = {
      'https://example.com/a.jpg': { x: 20, y: 30 },
      'https://example.com/b.jpg': { x: 80, y: 10 },
      'https://example.com/removed.jpg': { x: 50, y: 50 },
    };
    expect(prunePositions(['https://example.com/a.jpg', 'https://example.com/b.jpg'], positions)).toEqual({
      'https://example.com/a.jpg': { x: 20, y: 30 },
      'https://example.com/b.jpg': { x: 80, y: 10 },
    });
  });

  it('returns an empty object when urls is empty', () => {
    expect(prunePositions([], { 'https://example.com/a.jpg': { x: 10, y: 20 } })).toEqual({});
  });
});
