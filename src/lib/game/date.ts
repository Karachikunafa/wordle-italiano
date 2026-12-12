/**
 * Europe/Rome calendar helpers. The daily puzzle changes at midnight Italian
 * time for everyone, regardless of the visitor's own timezone.
 */
import { SITE } from "@/config/site";

const TZ = "Europe/Rome";
const DAY = 86_400_000;

const fmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function parts(d: Date) {
  const p: Record<string, number> = {};
  for (const { type, value } of fmt.formatToParts(d)) if (type !== "literal") p[type] = Number(value);
  return p as { year: number; month: number; day: number; hour: number; minute: number; second: number };
}

/** "YYYY-MM-DD" of the given instant, as seen in Rome. */
export function romeDateString(now: Date = new Date()): string {
  const p = parts(now);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** Days since 1970-01-01 for a "YYYY-MM-DD" calendar date (timezone-free arithmetic). */
export function dayIndex(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY);
}

export function dateFromDayIndex(idx: number): string {
  return new Date(idx * DAY).toISOString().slice(0, 10);
}

/** Puzzle #1 is SITE.launchDate. */
export function puzzleNumberForDate(date: string): number {
  return dayIndex(date) - dayIndex(SITE.launchDate) + 1;
}

export function dateForPuzzleNumber(n: number): string {
  return dateFromDayIndex(dayIndex(SITE.launchDate) + n - 1);
}

export function todayPuzzleNumber(now: Date = new Date()): number {
  return puzzleNumberForDate(romeDateString(now));
}

/** Rome's UTC offset (ms) at a given instant. */
function romeOffset(at: Date): number {
  const p = parts(at);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/** Milliseconds until the next midnight in Rome (DST-safe). */
export function msUntilRomeMidnight(now: Date = new Date()): number {
  const today = romeDateString(now);
  const nextMidnightWall = (dayIndex(today) + 1) * DAY; // wall-clock midnight expressed as UTC
  let guess = nextMidnightWall - romeOffset(now);
  // Re-check the offset at the target instant (handles DST switch nights).
  guess = nextMidnightWall - romeOffset(new Date(guess));
  return Math.max(0, guess - now.getTime());
}

export function formatCountdown(ms: number): string {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((v) => String(v).padStart(2, "0")).join(":");
}

const itDate = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "12 dicembre 2026" from "2026-12-12". */
export function formatItalianDate(date: string): string {
  return itDate.format(new Date(`${date}T12:00:00Z`));
}
