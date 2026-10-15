/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const FILES = {
  'index.html': 'index.html',
  'src/styles/index.css': 'src/styles/index.css',
  'src/styles/admin.css': 'src/styles/admin.css',
  'src/styles/App.css': 'src/styles/App.css',
  'src/components/admin/ToastContext.tsx': 'src/components/admin/ToastContext.tsx',
} as const;

describe('typography', () => {
  for (const [label, relativePath] of Object.entries(FILES)) {
    it(`${label} uses Geist and no removed families`, () => {
      const contents = readFileSync(join(process.cwd(), relativePath), 'utf8');
      expect(contents).toContain('Geist');
      expect(contents).not.toMatch(/Inter/);
      expect(contents).not.toMatch(/Rubik/);
      expect(contents).not.toMatch(/SF Pro Text/);
    });
  }
});
