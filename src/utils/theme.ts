import type { Theme, ThemePalette } from './types';

export const THEME_STORAGE_KEY = 'devportfolio-theme';

export const DEFAULT_THEME: Theme = 'dark';

export const THEME_PALETTES: Record<Theme, ThemePalette> = {
  dark: {
    fieldInk: '#e8e8e3',
    fieldBackground: '#121214',
  },
  light: {
    fieldInk: '#171717',
    fieldBackground: '#ffffff',
  },
};

export function parseTheme(raw: unknown): Theme {
  return raw === 'light' ? 'light' : DEFAULT_THEME;
}

export function getInitialTheme(
  storage: Pick<Storage, 'getItem'> | null = typeof window !== 'undefined' ? window.localStorage : null
): Theme {
  try {
    return parseTheme(storage?.getItem(THEME_STORAGE_KEY));
  } catch {
    return DEFAULT_THEME;
  }
}

export function applyThemeToDom(
  theme: Theme,
  doc: Document | null = typeof document !== 'undefined' ? document : null
): void {
  if (!doc) return;
  const isDark = theme === 'dark';
  doc.documentElement.classList.toggle('dark', isDark);
  doc.documentElement.dataset.theme = theme;
  doc.body?.classList.toggle('dark', isDark);
  doc.documentElement.style.colorScheme = theme;
}

export function setTheme(
  theme: Theme,
  storage: Pick<Storage, 'setItem'> | null = typeof window !== 'undefined' ? window.localStorage : null,
  doc: Document | null = typeof document !== 'undefined' ? document : null
): Theme {
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    void 0;
  }
  applyThemeToDom(theme, doc);
  return theme;
}

export function nextTheme(current: Theme): Theme {
  return current === 'dark' ? 'light' : 'dark';
}

export * from './themeTransition';
