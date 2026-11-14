const USER_AGENT = 'devportfolio-contributions-worker/1.0 (+https://rovicrodriguez.gitlab.io)';
const DAY_MS = 86_400_000;

function utcMs(date) {
  const [year, month, day] = date.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

function parseUsername(html) {
  const match = html.match(/data-graph-url="\/users\/([^/"]+)\/contributions"/i);
  if (!match) throw new Error('contributions page has no username');
  return match[1];
}

function parseHeadingTotal(html) {
  const heading = html.match(
    /<h2[^>]*id="js-contribution-activity-description"[^>]*>([\s\S]*?)<\/h2>/i,
  );
  if (!heading) throw new Error('contributions heading not found');
  const total = heading[1].replace(/<[^>]+>/g, ' ').match(/([\d,]+)\s+contributions?/i);
  if (!total) throw new Error('contributions heading total not found');
  return Number(total[1].replace(/,/g, ''));
}

function parseTooltips(html) {
  const tooltips = new Map();
  for (const [, id, text] of html.matchAll(
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/gi,
  )) {
    if (tooltips.has(id)) throw new Error(`duplicate tooltip for ${id}`);
    tooltips.set(id, text.replace(/<[^>]+>/g, ' ').trim());
  }
  return tooltips;
}

function countFromTooltip(text, id) {
  if (/^No contributions/i.test(text)) return 0;
  const match = text.match(/^([\d,]+)\s+contributions?\b/i);
  if (!match) throw new Error(`unreadable tooltip for ${id}: ${text}`);
  return Number(match[1].replace(/,/g, ''));
}

export function parseContributions(html, today = new Date()) {
  const username = parseUsername(html);
  const tooltips = parseTooltips(html);
  const cells = [];

  for (const tag of html.match(/<td\b[^>]*>/gi) ?? []) {
    const date = tag.match(/data-date="([^"]+)"/i)?.[1];
    if (!date) continue;
    const level = tag.match(/data-level="([^"]+)"/i)?.[1];
    const id = tag.match(/\bid="([^"]+)"/i)?.[1];
    if (level === undefined || !id) throw new Error(`contribution cell ${date} is incomplete`);

    const tooltip = tooltips.get(id);
    if (tooltip === undefined) throw new Error(`contribution cell ${date} has no tooltip`);

    cells.push({ date, count: countFromTooltip(tooltip, id), level: Number(level) });
  }

  if (cells.length < 365 || cells.length > 372) {
    throw new Error(`expected 365-372 contribution cells, got ${cells.length}`);
  }

  cells.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  for (const [index, cell] of cells.entries()) {
    if (!Number.isInteger(cell.level) || cell.level < 0 || cell.level > 4) {
      throw new Error(`invalid level ${cell.level} on ${cell.date}`);
    }
    if (index === 0) continue;
    const gap = utcMs(cell.date) - utcMs(cells[index - 1].date);
    if (gap !== DAY_MS) throw new Error(`dates are not consecutive at ${cell.date}`);
  }

  const total = cells.reduce((sum, cell) => sum + cell.count, 0);
  const headingTotal = parseHeadingTotal(html);
  if (total !== headingTotal) {
    throw new Error(`cell total ${total} does not match heading total ${headingTotal}`);
  }

  const lastDate = utcMs(cells[cells.length - 1].date);
  const todayDate = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const ageDays = (todayDate - lastDate) / DAY_MS;
  if (ageDays < 0 || ageDays > 3) {
    throw new Error(`calendar ends ${ageDays} days from today`);
  }

  return {
    username,
    days: cells.map(({ date, count, level }) => ({ date, count, level })),
  };
}

export async function fetchContributions(username) {
  const response = await fetch(
    `https://github.com/users/${encodeURIComponent(username)}/contributions`,
    { headers: { 'User-Agent': USER_AGENT, Accept: 'text/html' } },
  );
  if (!response.ok) {
    throw new Error(`GitHub responded ${response.status} for ${username}`);
  }

  const snapshot = parseContributions(await response.text());
  if (snapshot.username.toLowerCase() !== username.toLowerCase()) {
    throw new Error(`requested ${username} but the page is for ${snapshot.username}`);
  }
  return snapshot;
}
