export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

export interface ContributionSnapshot {
  username: string;
  days: ContributionDay[];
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

export function totalContributions(days: ContributionDay[]): number {
  return days.reduce((total, day) => total + day.count, 0);
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function formatContributionLabel(day: Pick<ContributionDay, 'date' | 'count'>): string {
  const [year, month, dayNum] = day.date.split('-').map(Number);
  const monthName = MONTH_NAMES[month - 1];
  return `${monthName} ${dayNum}, ${year}: ${day.count} contribution${day.count === 1 ? '' : 's'}`;
}
