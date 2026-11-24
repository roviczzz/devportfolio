// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import GithubContributions from './GithubContributions';
import type { ContributionDay, ContributionSnapshot } from '../utils/githubContributions';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function buildSnapshotEndingOn(endDate: string, count = 200): ContributionSnapshot {
  const end = new Date(`${endDate}T00:00:00Z`);
  const days: ContributionDay[] = [];
  for (let index = count - 1; index >= 0; index -= 1) {
    const day = new Date(end);
    day.setUTCDate(end.getUTCDate() - index);
    days.push({
      date: day.toISOString().slice(0, 10),
      count: 1,
      level: 1,
    });
  }
  return { username: 'roviczzz', days };
}

let root: Root | null = null;
let host: HTMLElement | null = null;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
  vi.unstubAllGlobals();
});

describe('GithubContributions month labels', () => {
  it('never places month labels in adjacent columns when a partial leading month spans only column 0', async () => {
    const snapshot = buildSnapshotEndingOn('2026-11-24');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => snapshot,
      }),
    );

    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(<GithubContributions />);
    });

    const labels = Array.from(host.querySelectorAll<HTMLElement>('.gh-month')).map((element) => ({
      label: element.textContent,
      column: Number(element.style.gridColumn),
    }));

    expect(labels.map((entry) => entry.label)).toEqual(['Aug', 'Sep', 'Oct', 'Nov']);
    for (let index = 1; index < labels.length; index += 1) {
      expect(labels[index].column - labels[index - 1].column).toBeGreaterThanOrEqual(2);
    }
  });
});
