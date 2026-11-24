import { describe, it, expect, beforeEach } from 'vitest';
import {
  THEME_STORAGE_KEY,
  DEFAULT_THEME,
  THEME_PALETTES,
  parseTheme,
  getInitialTheme,
  applyThemeToDom,
  setTheme,
  nextTheme,
} from './theme';

describe('theme', () => {
  beforeEach(() => {
    document.documentElement.classList.remove('dark');
    delete document.documentElement.dataset.theme;
    document.documentElement.style.colorScheme = '';
    document.body.classList.remove('dark');
  });

  describe('parseTheme', () => {
    it('returns dark by default for null, undefined, empty, and invalid values', () => {
      expect(DEFAULT_THEME).toBe('dark');
      expect(parseTheme(null)).toBe('dark');
      expect(parseTheme(undefined)).toBe('dark');
      expect(parseTheme('')).toBe('dark');
      expect(parseTheme('system')).toBe('dark');
      expect(parseTheme(123)).toBe('dark');
    });

    it('returns dark and light for valid theme values', () => {
      expect(parseTheme('dark')).toBe('dark');
      expect(parseTheme('light')).toBe('light');
    });
  });

  describe('getInitialTheme', () => {
    it('reads valid theme from storage and defaults to dark when missing', () => {
      const store = new Map<string, string>();
      const mockStorage = {
        getItem: (key: string) => store.get(key) ?? null,
      };

      expect(getInitialTheme(mockStorage)).toBe('dark');

      store.set(THEME_STORAGE_KEY, 'light');
      expect(getInitialTheme(mockStorage)).toBe('light');

      store.set(THEME_STORAGE_KEY, 'dark');
      expect(getInitialTheme(mockStorage)).toBe('dark');
    });

    it('falls back to dark when storage throws', () => {
      const brokenStorage = {
        getItem: () => {
          throw new Error('storage blocked');
        },
      };
      expect(getInitialTheme(brokenStorage)).toBe('dark');
    });
  });

  describe('applyThemeToDom and setTheme', () => {
    it('applies dark and light classes, data-theme, and colorScheme idempotently', () => {
      applyThemeToDom('dark', document);
      applyThemeToDom('dark', document);
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(document.body.classList.contains('dark')).toBe(true);
      expect(document.documentElement.dataset.theme).toBe('dark');
      expect(document.documentElement.style.colorScheme).toBe('dark');

      applyThemeToDom('light', document);
      applyThemeToDom('light', document);
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      expect(document.body.classList.contains('dark')).toBe(false);
      expect(document.documentElement.dataset.theme).toBe('light');
      expect(document.documentElement.style.colorScheme).toBe('light');
    });

    it('persists theme to storage and syncs DOM', () => {
      const store = new Map<string, string>();
      const mockStorage = {
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
      };

      expect(setTheme('light', mockStorage, document)).toBe('light');
      expect(store.get(THEME_STORAGE_KEY)).toBe('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      expect(document.documentElement.dataset.theme).toBe('light');

      expect(setTheme('dark', mockStorage, document)).toBe('dark');
      expect(store.get(THEME_STORAGE_KEY)).toBe('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(document.documentElement.dataset.theme).toBe('dark');
    });
  });

  describe('nextTheme and THEME_PALETTES', () => {
    it('toggles between dark and light', () => {
      expect(nextTheme('dark')).toBe('light');
      expect(nextTheme('light')).toBe('dark');
    });

    it('provides distinct ASCII field palettes for dark and light modes', () => {
      expect(THEME_PALETTES.dark.fieldBackground).not.toBe(THEME_PALETTES.light.fieldBackground);
      expect(THEME_PALETTES.dark.fieldInk).not.toBe(THEME_PALETTES.light.fieldInk);
    });
  });
});
