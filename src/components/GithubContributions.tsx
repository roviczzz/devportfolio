import { useEffect, useState } from 'react';
import baseline from '../data/github-contributions.json';
import {
  isValidSnapshot,
  selectRecentDays,
  summarize,
  type ContributionDay,
  type ContributionSnapshot,
} from '../utils/githubContributions';

const WORKER_URL = 'https://devportfolio-contributions.rovic-rodriguez.workers.dev/';
const WEEKS = 26;
const DAYS = WEEKS * 7;
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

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
  const summary = summarize(days);
  const monthLabels: { column: number; label: string }[] = [];
  let previousMonth = '';

  weeks.forEach((week, column) => {
    const first = week.find((day): day is ContributionDay => day !== null);
    if (!first) return;
    const month = first.date.slice(0, 7);
    if (month !== previousMonth) {
      monthLabels.push({ column, label: MONTH_LABELS[Number(month.slice(5, 7)) - 1] });
      previousMonth = month;
    }
  });

  const summaryLabel = `GitHub contributions for ${snapshot.username}: ${summary.total} in the last 26 weeks, current streak ${summary.currentStreak} day${summary.currentStreak === 1 ? '' : 's'}, best day ${summary.bestDay?.count ?? 0}, ${summary.activePercent}% active days.`;

  return (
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
        <span className="gh-total" title="Contributions in the last 26 weeks">
          {summary.total.toLocaleString('en-US')}
        </span>
      </div>

      <div className="gh-chart">
        <div className="gh-months" aria-hidden="true">
          {monthLabels.map(({ column, label }) => (
            <span key={`${column}-${label}`} className="gh-month" style={{ gridColumn: column + 1 }}>
              {label}
            </span>
          ))}
        </div>

        <div className="gh-body">
          <div className="gh-weekdays" aria-hidden="true">
            {WEEKDAY_LABELS.map((label, row) => (
              <span key={row} className="gh-weekday">{label}</span>
            ))}
          </div>

          <div className="gh-grid" role="img" aria-label={summaryLabel}>
            {weeks.map((week, column) =>
              week.map((day, row) =>
                day ? (
                  <span
                    key={day.date}
                    className={`gh-cell gh-level-${day.level}`}
                    title={`${day.date}: ${day.count} contribution${day.count === 1 ? '' : 's'}`}
                  />
                ) : (
                  <span key={`empty-${column}-${row}`} className="gh-cell" />
                ),
              ),
            )}
          </div>
        </div>
      </div>

      <div className="gh-stats">
        <div className="gh-stat">
          <span className="gh-stat-value">{summary.currentStreak}d</span>
          <span className="gh-stat-label">streak</span>
        </div>
        <div className="gh-stat">
          <span className="gh-stat-value">{summary.bestDay?.count ?? 0}</span>
          <span className="gh-stat-label">best day</span>
        </div>
        <div className="gh-stat">
          <span className="gh-stat-value">{summary.activePercent}%</span>
          <span className="gh-stat-label">active</span>
        </div>
      </div>

      <div className="gh-legend" aria-hidden="true">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <span key={level} className={`gh-cell gh-level-${level}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
