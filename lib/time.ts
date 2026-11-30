/** Dates are calendar days in America/Chicago, stored as YYYY-MM-DD. */

export function chicagoISO(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

/** 0 Sunday … 6 Saturday, from the calendar date itself. */
export function weekdayIndex(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function mondayOf(iso: string): string {
  const wd = weekdayIndex(iso);
  const delta = wd === 0 ? -6 : 1 - wd;
  return addDays(iso, delta);
}

/** Mon–Fri this week. On Saturday or Sunday, the coming Monday. */
export function focusWeekStart(today = chicagoISO()): string {
  const monday = mondayOf(today);
  const wd = weekdayIndex(today);
  if (wd === 0 || wd === 6) return addDays(monday, 7);
  return monday;
}

export function formatLong(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function formatShort(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export const DAY_LABELS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;

export function recentSchoolDays(today: string, count: number): string[] {
  const days: string[] = [];
  let cursor = addDays(today, -1);
  while (days.length < count) {
    const wd = weekdayIndex(cursor);
    if (wd !== 0 && wd !== 6) days.push(cursor);
    cursor = addDays(cursor, -1);
  }
  return days.reverse();
}
