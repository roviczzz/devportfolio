import { describe, it, expect } from 'vitest';
import { parseContributions } from './parse.mjs';

const START = '2025-11-12'; // Wednesday: leading partial week
const DAYS = 371;
const TOTAL_LABEL = 'in the last year';

function addDays(date, offset) {
  const parsed = new Date(`${date}T00:00:00Z`);
  parsed.setUTCDate(parsed.getUTCDate() + offset);
  return parsed.toISOString().slice(0, 10);
}

function baseDays() {
  return Array.from({ length: DAYS }, (_, index) => {
    // 12 is the peak, shared by two days; index 3 has no contributions.
    const count = index === 5 || index === 300 ? 12 : index === 3 ? 0 : (index % 4) * 2;
    return { date: addDays(START, index), count, level: Math.min(4, count) };
  });
}

function fixture({ headingTotal, omitTooltipAt, omitCellAt, levelAt } = {}) {
  const days = baseDays();
  const kept = days.filter((_, index) => index !== omitCellAt);

  const cells = [...kept].reverse().map((day, index) => {
    const sourceIndex = days.indexOf(day);
    const level = sourceIndex === levelAt ? 5 : day.level;
    return `<td tabindex="0" data-ix="${index}" data-date="${day.date}" id="cell-${sourceIndex}" data-level="${level}" role="gridcell" class="ContributionCalendar-day"></td>`;
  });

  const tooltips = days.map((day, index) => {
    if (index === omitTooltipAt) return '';
    const text = day.count === 0
      ? 'No contributions'
      : `${day.count} contribution${day.count === 1 ? '' : 's'}`;
    return `<tool-tip id="tip-${index}" for="cell-${index}" popover="manual" data-type="label" class="sr-only position-absolute">${text} on ${day.date}.</tool-tip>`;
  });

  const total = kept.reduce((sum, day) => sum + day.count, 0);
  const displayedTotal = headingTotal ?? total;

  return `<html><body>
    <h2 tabindex="-1" id="js-contribution-activity-description" class="f4 text-normal mb-2">
      ${displayedTotal.toLocaleString('en-US')}
      contributions
      ${TOTAL_LABEL}
    </h2>
    <div class="js-calendar-graph" data-graph-url="/users/octocat/contributions">
      ${cells.join('\n')}
    </div>
    ${tooltips.join('\n')}
  </body></html>`;
}

function lastDate() {
  return addDays(START, DAYS - 1);
}

describe('parseContributions', () => {
  it('returns a sorted, consecutive snapshot that matches the heading total', () => {
    const snapshot = parseContributions(fixture(), new Date(`${lastDate()}T00:00:00Z`));
    const days = baseDays();

    expect(snapshot.username).toBe('octocat');
    expect(snapshot.days).toHaveLength(DAYS);
    expect(snapshot.days[0]).toEqual(days[0]);
    expect(snapshot.days[snapshot.days.length - 1]).toEqual(days[days.length - 1]);
    expect(snapshot.days.reduce((sum, day) => sum + day.count, 0)).toBe(
      days.reduce((sum, day) => sum + day.count, 0),
    );
    expect(snapshot.days[3]).toMatchObject({ date: addDays(START, 3), count: 0 });
    expect(snapshot.days.filter((day) => day.count === 12)).toHaveLength(2);
  });

  it('rejects a cell without a tooltip', () => {
    expect(() => parseContributions(fixture({ omitTooltipAt: 10 }), new Date(lastDate())))
      .toThrow(/no tooltip/);
  });

  it('rejects non-consecutive dates', () => {
    expect(() => parseContributions(fixture({ omitCellAt: 10 }), new Date(lastDate())))
      .toThrow(/not consecutive/);
  });

  it('rejects a level outside 0-4', () => {
    expect(() => parseContributions(fixture({ levelAt: 10 }), new Date(lastDate())))
      .toThrow(/invalid level 5/);
  });

  it('rejects a sum that disagrees with the heading total', () => {
    expect(() => parseContributions(fixture({ headingTotal: 1 }), new Date(lastDate())))
      .toThrow(/does not match heading total/);
  });
});
