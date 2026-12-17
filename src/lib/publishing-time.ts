// Editors submit minute precision in UTC (CMS) or East Africa time (notices).
export function parseMinute(value: string, zone: "UTC" | "EAT") {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)) return null;
  const wall = new Date(value + ":00Z");
  if (!Number.isFinite(wall.getTime()) || wall.toISOString().slice(0, 16) !== value) return null;
  return new Date(wall.getTime() - (zone === "EAT" ? 3 * 3600000 : 0));
}

export function approvedTime(schedule: Date | null, now = new Date()) {
  return schedule && schedule > now ? schedule : now;
}
