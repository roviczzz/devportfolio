import { describe, it, expect } from 'vitest';
import {
  isValidSnapshot,
  selectRecentDays,
  summarize,
  type ContributionDay,
  type ContributionSnapshot,
} from './githubContributions';

const START = '2026-01-01';

function addDays(date: string, offset: number): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  parsed.setUTCDate(parsed.getUTCDate() + offset);
  return parsed.toISOString().slice(0, 10);
}

function days(counts: number[]): ContributionDay[] {
  return counts.map((count, index) => ({
    date: addDays(START, index),
    count,
    level: Math.min(4, count),
  }));
}

function snapshot(counts: number[], username = 'octocat'): ContributionSnapshot {
  return { username, days: days(counts) };
}

describe('isValidSnapshot', () => {
  it('accepts a consecutive snapshot with levels 0-4', () => {
    expect(isValidSnapshot(snapshot([0, 1, 4]))).toBe(true);
  });

  it('rejects gapped dates', () => {
    const candidate = snapshot([1, 1, 1]);
    candidate.days[2] = { ...candidate.days[2], date: addDays(START, 3) };
    expect(isValidSnapshot(candidate)).toBe(false);
  });

  it('rejects a negative count', () => {
    expect(isValidSnapshot(snapshot([0, -1]))).toBe(false);
  });

  it('rejects a level above 4', () => {
    const candidate = snapshot([1]);
    candidate.days[0].level = 5;
    expect(isValidSnapshot(candidate)).toBe(false);
  });

  it('rejects a missing username', () => {
    const candidate = { days: days([1]) };
    expect(isValidSnapshot(candidate)).toBe(false);
  });
});

describe('selectRecentDays', () => {
  it('returns every day when the snapshot is shorter than the window', () => {
    const candidate = snapshot(Array.from({ length: 10 }, () => 1));
    expect(selectRecentDays(candidate, 182)).toHaveLength(10);
  });

  it('returns the trailing window', () => {
    const candidate = snapshot(Array.from({ length: 200 }, () => 1));
    const recent = selectRecentDays(candidate, 182);
    expect(recent).toHaveLength(182);
    expect(recent[recent.length - 1]).toEqual(candidate.days[199]);
  });
});

describe('summarize', () => {
  it('counts an unbroken streak through every day', () => {
    expect(summarize(days([1, 2, 3, 4])).currentStreak).toBe(4);
  });

  it('stops the streak at the most recent zero', () => {
    expect(summarize(days([2, 3, 0])).currentStreak).toBe(0);
  });

  it('stops the streak at an earlier zero', () => {
    expect(summarize(days([1, 0, 2, 3])).currentStreak).toBe(2);
  });

  it('reports the most recent of tied peak days', () => {
    const summary = summarize(days([1, 5, 2, 5]));
    expect(summary.bestDay).toEqual({ date: addDays(START, 3), count: 5 });
  });

  it('reports zero percent for a period with no contributions', () => {
    const summary = summarize(days([0, 0, 0]));
    expect(summary.activePercent).toBe(0);
    expect(summary.total).toBe(0);
  });

  it('rounds the active-day percentage to the nearest whole percent', () => {
    expect(summarize(days([1, 0, 1])).activePercent).toBe(67);
    expect(summarize(days([1, 0, 0])).activePercent).toBe(33);
  });

  it('sums the supplied period', () => {
    expect(summarize(days([1, 2, 3])).total).toBe(6);
  });
});
