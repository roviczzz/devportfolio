import { describe, it, expect } from 'vitest';
import {
  formatContributionLabel,
  isValidSnapshot,
  selectRecentDays,
  totalContributions,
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

describe('totalContributions', () => {
  it('sums the supplied period', () => {
    expect(totalContributions(days([1, 2, 3]))).toBe(6);
  });

  it('returns zero for a period with no contributions', () => {
    expect(totalContributions(days([0, 0, 0]))).toBe(0);
  });
});

describe('formatContributionLabel', () => {
  it('formats a date as Month Date, Year: x contributions', () => {
    expect(formatContributionLabel({ date: '2026-07-27', count: 2 })).toBe(
      'Jul 27, 2026: 2 contributions',
    );
    expect(formatContributionLabel({ date: '2026-11-04', count: 1 })).toBe(
      'Nov 4, 2026: 1 contribution',
    );
  });
});
