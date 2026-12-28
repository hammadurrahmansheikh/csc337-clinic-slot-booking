const CLINIC_TIME_ZONE = "Asia/Karachi";

/** Today's calendar date at the clinic, as UTC midnight (how PostgreSQL DATE values arrive). */
export function clinicToday(now = new Date()): Date {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: CLINIC_TIME_ZONE }).format(now);
  return new Date(`${day}T00:00:00.000Z`);
}

/** Current clinic time as HH:mm. */
export function clinicTime(now = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: CLINIC_TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(now);
}

/** Formats a YYYY-MM-DD date without shifting it between time zones. */
export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric",
  }).format(new Date(`${date}T00:00:00.000Z`));
}
