export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

export interface ContributionSnapshot {
  username: string;
  days: ContributionDay[];
}

export interface BestDay {
  date: string;
  count: number;
}

export interface ContributionSummary {
  total: number;
  currentStreak: number;
  bestDay: BestDay | null;
  activePercent: number;
}

const DAY_MS = 86_400_000;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function utcMs(date: string): number {
  const [year, month, day] = date.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

export function isValidSnapshot(value: unknown): value is ContributionSnapshot {
  if (typeof value !== 'object' || value === null) return false;
  const { username, days } = value as { username?: unknown; days?: unknown };
  if (typeof username !== 'string' || username.length === 0) return false;
  if (!Array.isArray(days) || days.length === 0) return false;

  let previous = Number.NaN;
  for (const entry of days) {
    if (typeof entry !== 'object' || entry === null) return false;
    const { date, count, level } = entry as Record<string, unknown>;
    if (typeof date !== 'string' || !DATE_PATTERN.test(date)) return false;

    const time = utcMs(date);
    if (new Date(time).toISOString().slice(0, 10) !== date) return false;
    if (Number.isFinite(previous) && time - previous !== DAY_MS) return false;
    previous = time;

    if (!Number.isInteger(count) || (count as number) < 0) return false;
    if (!Number.isInteger(level) || (level as number) < 0 || (level as number) > 4) return false;
  }

  return true;
}

export function selectRecentDays(snapshot: ContributionSnapshot, count: number): ContributionDay[] {
  return snapshot.days.slice(-count);
}

export function summarize(days: ContributionDay[]): ContributionSummary {
  let total = 0;
  let activeDays = 0;
  let currentStreak = 0;
  let bestDay: BestDay | null = null;

  for (const day of days) {
    total += day.count;
    if (day.count > 0) activeDays++;
    if (!bestDay || day.count >= bestDay.count) bestDay = { date: day.date, count: day.count };
  }

  for (let index = days.length - 1; index >= 0 && days[index].count > 0; index--) {
    currentStreak++;
  }

  return {
    total,
    currentStreak,
    bestDay,
    activePercent: days.length === 0 ? 0 : Math.round((activeDays / days.length) * 100),
  };
}
