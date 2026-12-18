// Only dates, counts and GitHub's five intensity levels cross the server boundary.
// Days appear in weekday rows (not in date order) on the public profile.
export const dayMs = 86400000;
export const dateKey = (ms) => new Date(ms).toISOString().slice(0, 10);
const attr = (tag, name) => tag.match(new RegExp('\\s' + name + '=["\']([^"\']+)["\']', 'i'))?.[1];

export function readCalendar(html) {
  const tips = new Map();
  for (const [tag, body] of html.matchAll(/<tool-tip\b[^>]*>([\s\S]*?)<\/tool-tip>/gi)) {
    const key = attr(tag, 'for');
    const match = body
      .replace(/<[^>]+>/g, ' ')
      .trim()
      .match(/^(No|[0-9,]+) contributions?\b/i);
    if (key && match) tips.set(key, /^no$/i.test(match[1]) ? 0 : Number(match[1].replaceAll(',', '')));
  }
  const days = new Map();
  for (const [tag] of html.matchAll(/<(?:td|rect)\b[^>]*\bdata-date=[^>]*>/gi)) {
    const date = attr(tag, 'data-date');
    const level = Number(attr(tag, 'data-level'));
    const count = tips.get(attr(tag, 'id')) ?? Number(attr(tag, 'data-count'));
    if (
      !/^\d{4}-\d\d-\d\d$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      dateKey(date) !== date ||
      !Number.isInteger(level) ||
      level < 0 ||
      level > 4 ||
      !Number.isSafeInteger(count) ||
      count < 0 ||
      (count === 0) !== (level === 0)
    )
      continue;
    days.set(date, [count, level]);
  }
  const keys = [...days.keys()].sort().slice(-365);
  if (keys.length !== 365 || Date.parse(keys.at(-1)) - Date.parse(keys[0]) !== 364 * dayMs) {
    throw new Error('Incomplete contribution calendar');
  }
  return { start: keys[0], days: keys.map((key) => days.get(key)) };
}

export function expandCalendar({ start, days }) {
  const first = Date.parse(start);
  return days.map(([count, level], i) => ({ date: dateKey(first + i * dayMs), count, level }));
}

export function activitySummary(days) {
  let total = 0,
    active = 0,
    longest = 0,
    run = 0,
    peak = 0;
  for (const [i, day] of days.entries()) {
    total += day.count;
    run = day.count ? run + 1 : 0;
    active += Number(day.count > 0);
    longest = Math.max(longest, run);
    if (day.count > days[peak].count) peak = i;
  }
  return { total, active, longest, peak };
}
