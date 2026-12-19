import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PortfolioData } from './types';

const { mockRpc, mockFrom } = vi.hoisted(() => ({
  mockRpc: vi.fn(),
  mockFrom: vi.fn(),
}));

vi.mock('./supabase', () => ({
  supabase: {
    rpc: mockRpc,
    from: mockFrom,
  },
}));

import {
  PORTFOLIO_CACHE_KEY,
  fetchPortfolioData,
  normalizePortfolioData,
  readCachedPortfolio,
  writeCachedPortfolio,
} from './portfolioData';

const SAMPLE_PAYLOAD: PortfolioData = {
  about: {
    id: 'about-1',
    content: 'Developer portfolio',
    updated_at: '2026-01-01T00:00:00Z',
  },
  experiences: [],
  tech_stack: [],
  tech_categories: [],
  certificates: [],
  projects: [],
  widgets: [],
  social_links: [],
  resume_url: 'https://example.com/resume.pdf',
};

describe('portfolioData', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockRpc.mockReset();
    mockFrom.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('normalizes valid payloads and rejects non-objects', () => {
    expect(normalizePortfolioData(null)).toBeNull();
    expect(normalizePortfolioData([])).toBeNull();
    expect(normalizePortfolioData({ resume_url: 'https://example.com/cv.pdf' })).toEqual({
      about: null,
      experiences: [],
      tech_stack: [],
      tech_categories: [],
      certificates: [],
      projects: [],
      widgets: [],
      social_links: [],
      resume_url: 'https://example.com/cv.pdf',
    });
  });

  it('handles missing and corrupt localStorage entries safely', () => {
    expect(readCachedPortfolio()).toBeNull();
    window.localStorage.setItem(PORTFOLIO_CACHE_KEY, '{not-json');
    expect(readCachedPortfolio()).toBeNull();

    writeCachedPortfolio(SAMPLE_PAYLOAD);
    expect(readCachedPortfolio()).toEqual(SAMPLE_PAYLOAD);
  });

  it('fetches from the Worker endpoint first and caches the result', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(SAMPLE_PAYLOAD), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const data = await fetchPortfolioData('https://worker.example/portfolio');

    expect(fetchSpy).toHaveBeenCalledWith('https://worker.example/portfolio', { method: 'GET' });
    expect(mockRpc).not.toHaveBeenCalled();
    expect(data).toEqual(SAMPLE_PAYLOAD);
    expect(readCachedPortfolio()).toEqual(SAMPLE_PAYLOAD);
  });

  it('falls back to supabase.rpc when the Worker returns an error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('upstream error', { status: 502 })
    );
    mockRpc.mockResolvedValueOnce({ data: SAMPLE_PAYLOAD, error: null });

    const data = await fetchPortfolioData('https://worker.example/portfolio');

    expect(mockRpc).toHaveBeenCalledWith('get_portfolio_data');
    expect(data).toEqual(SAMPLE_PAYLOAD);
    expect(readCachedPortfolio()).toEqual(SAMPLE_PAYLOAD);
  });
});
