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
    it(`${label} uses Geist with Inter fallback and no removed families`, () => {
      const contents = readFileSync(join(process.cwd(), relativePath), 'utf8');
      expect(contents).toContain('Geist');
      expect(contents).toContain('Inter');
      expect(contents).not.toMatch(/Rubik/);
      expect(contents).not.toMatch(/SF Pro Text/);
      expect(contents).not.toMatch(/SF Pro Icons/);
    });
  }

  it('App.css body stack drops Helvetica and Arial fallbacks', () => {
    const contents = readFileSync(join(process.cwd(), 'src/styles/App.css'), 'utf8');
    const body = contents.match(/body\s*\{[^}]*\}/)?.[0] ?? '';
    expect(body).toContain("'Geist', 'Inter', sans-serif");
    expect(body).not.toMatch(/Helvetica|Arial|SF Pro/);
  });
});
