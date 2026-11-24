import { describe, it, expect, vi } from 'vitest';

vi.mock('./supabase', () => ({
  supabase: {},
}));

import {
  resolveTechDomain,
  buildLogoDevUrl,
  fetchAndUploadTechLogo,
} from './logodev';

describe('resolveTechDomain', () => {
  it('resolves known technologies case-insensitively', () => {
    expect(resolveTechDomain('React')).toBe('react.dev');
    expect(resolveTechDomain('  TYPESCRIPT  ')).toBe('typescriptlang.org');
    expect(resolveTechDomain('PostgresSQL')).toBe('postgresql.org');
    expect(resolveTechDomain('Tailwind CSS')).toBe('tailwindcss.com');
    expect(resolveTechDomain('Claude Code')).toBe('anthropic.com');
    expect(resolveTechDomain('VS Code')).toBe('code.visualstudio.com');
    expect(resolveTechDomain('MacOS')).toBe('apple.com');
  });

  it('uses an explicit valid domainOverride when provided', () => {
    expect(resolveTechDomain('CustomTool', 'customtool.io')).toBe('customtool.io');
    expect(resolveTechDomain('CustomTool', 'https://sub.example.com/path')).toBe('sub.example.com');
  });

  it('returns null for invalid domain overrides or unknown tech names', () => {
    expect(resolveTechDomain('Openchamber')).toBeNull();
    expect(resolveTechDomain('Spec-Kit')).toBeNull();
    expect(resolveTechDomain('   ')).toBeNull();
    expect(resolveTechDomain('CustomTool', 'not a domain')).toBeNull();
  });
});

describe('buildLogoDevUrl', () => {
  it('constructs a Logo.dev WebP URL with size=128 and fallback=404', () => {
    const url = buildLogoDevUrl('react.dev', 'pk_test_123');
    expect(url).toBe(
      'https://img.logo.dev/react.dev?token=pk_test_123&format=webp&size=128&fallback=404'
    );
  });
});

describe('fetchAndUploadTechLogo', () => {
  it('fetches logo blob, uploads to portfolio-assets/tech-stack, and returns publicUrl', async () => {
    const fakeBlob = new Blob(['webp-bytes'], { type: 'image/webp' });
    const fetchFn = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      blob: () => Promise.resolve(fakeBlob),
    });
    const uploadMock = vi.fn().mockResolvedValue({ error: null });
    const getPublicUrlMock = vi.fn().mockImplementation((path: string) => ({
      data: { publicUrl: `https://storage.example.com/portfolio-assets/${path}` },
    }));
    const storageClient = {
      storage: {
        from: vi.fn().mockReturnValue({
          upload: uploadMock,
          getPublicUrl: getPublicUrlMock,
        }),
      },
    } as unknown as Parameters<typeof fetchAndUploadTechLogo>[0]['storageClient'];

    const url = await fetchAndUploadTechLogo({
      name: 'React',
      token: 'pk_123',
      fetchFn: fetchFn as unknown as typeof fetch,
      storageClient,
    });

    expect(fetchFn).toHaveBeenCalledWith(
      'https://img.logo.dev/react.dev?token=pk_123&format=webp&size=128&fallback=404'
    );
    expect(uploadMock).toHaveBeenCalledTimes(1);
    expect(url).toMatch(/^https:\/\/storage\.example\.com\/portfolio-assets\/tech-stack\/react_/);
  });

  it('returns null without uploading when domain cannot be resolved or Logo.dev returns 404', async () => {
    const fetchFn = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
    });
    const uploadMock = vi.fn();
    const storageClient = {
      storage: {
        from: vi.fn().mockReturnValue({ upload: uploadMock }),
      },
    } as unknown as Parameters<typeof fetchAndUploadTechLogo>[0]['storageClient'];

    const unmapped = await fetchAndUploadTechLogo({
      name: 'Openchamber',
      token: 'pk_123',
      fetchFn: fetchFn as unknown as typeof fetch,
      storageClient,
    });
    expect(unmapped).toBeNull();
    expect(fetchFn).not.toHaveBeenCalled();

    const notFound = await fetchAndUploadTechLogo({
      name: 'React',
      token: 'pk_123',
      fetchFn: fetchFn as unknown as typeof fetch,
      storageClient,
    });
    expect(notFound).toBeNull();
    expect(uploadMock).not.toHaveBeenCalled();
  });
});
