import { useEffect, useState } from 'react';
import baseline from '../data/github-contributions.json';
import {
  isValidSnapshot,
  selectRecentDays,
  totalContributions,
  type ContributionDay,
  type ContributionSnapshot,
} from '../utils/githubContributions';
import { Tooltip, TooltipGroup } from './ui/tooltip-group';

const WORKER_URL = 'https://devportfolio-contributions.rovic-rodriguez.workers.dev/';
const WEEKS = 18;
const DAYS = WEEKS * 7;
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function weekdayIndex(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

function buildWeeks(days: ContributionDay[]): (ContributionDay | null)[][] {
  const padded: (ContributionDay | null)[] = [
    ...Array.from({ length: weekdayIndex(days[0].date) }, () => null),
    ...days,
  ];
  const weeks: (ContributionDay | null)[][] = [];
  for (let index = 0; index < padded.length; index += 7) {
    weeks.push(Array.from({ length: 7 }, (_, row) => padded[index + row] ?? null));
  }
  return weeks.slice(-WEEKS);
}

export default function GithubContributions() {
  const [snapshot, setSnapshot] = useState<ContributionSnapshot>(baseline);

  useEffect(() => {
    let cancelled = false;
    fetch(WORKER_URL)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data) => {
        if (!cancelled && isValidSnapshot(data)) setSnapshot(data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const days = selectRecentDays(snapshot, DAYS);
  const weeks = buildWeeks(days);
  const total = totalContributions(days);
  const monthLabels: { column: number; label: string }[] = [];
  let previousMonth = '';

  weeks.forEach((week, column) => {
    const first = week.find((day): day is ContributionDay => day !== null);
    if (!first) return;
    const month = first.date.slice(0, 7);
    if (month !== previousMonth) {
      if (monthLabels.length > 0 && column - monthLabels[monthLabels.length - 1].column < 2) {
        monthLabels.pop();
      }
      monthLabels.push({ column, label: MONTH_LABELS[Number(month.slice(5, 7)) - 1] });
      previousMonth = month;
    }
  });

  const summaryLabel = `GitHub contributions for ${snapshot.username}: ${total} in the last 4 months.`;

  return (
    <TooltipGroup>
      <div className="gh-widget">
        <div className="gh-header">
          <a
            className="gh-user"
            href={`https://github.com/${snapshot.username}`}
            target="_blank"
            rel="noreferrer"
          >
            @{snapshot.username}
          </a>
          <Tooltip label="Contributions in the last 4 months" side="top">
            <span className="gh-total" aria-label="Contributions in the last 4 months">
              {total.toLocaleString('en-US')}
            </span>
          </Tooltip>
        </div>

        <div className="gh-months" aria-hidden="true">
          {monthLabels.map(({ column, label }) => (
            <span key={`${column}-${label}`} className="gh-month" style={{ gridColumn: column + 1 }}>
              {label}
            </span>
          ))}
        </div>

        <div className="gh-grid" role="img" aria-label={summaryLabel}>
          {weeks.map((week, column) =>
            week.map((day, row) => {
              if (!day) {
                return <span key={`empty-${column}-${row}`} className="gh-cell" />;
              }
              const cellLabel = `${day.date}: ${day.count} contribution${day.count === 1 ? '' : 's'}`;
              return (
                <Tooltip key={day.date} label={cellLabel} side="top">
                  <span
                    className={`gh-cell gh-level-${day.level}`}
                    aria-label={cellLabel}
                  />
                </Tooltip>
              );
            }),
          )}
        </div>
      </div>
    </TooltipGroup>
  );
}
