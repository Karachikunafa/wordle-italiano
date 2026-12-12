"use client";
/**
 * Everything personal lives in the browser (localStorage) and never leaves it:
 * settings, game progress, statistics and the local leaderboard.
 */

const PREFIX = "paroli:";

export function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? ({ ...fallbackObj(fallback), ...JSON.parse(raw) } as T) : fallback;
  } catch {
    return fallback;
  }
}

function fallbackObj<T>(f: T): object {
  return f && typeof f === "object" && !Array.isArray(f) ? (f as object) : {};
}

export function loadRaw<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function save(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full or disabled: the game still works for this session */
  }
}

export function remove(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}

// ---------------------------------------------------------------- settings
export type Settings = {
  hard: boolean;
  theme: "system" | "light" | "dark";
  highContrast: boolean;
  sound: boolean;
  vibration: boolean;
  keyboard: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  hard: false,
  theme: "system",
  highContrast: false,
  sound: false,
  vibration: true,
  keyboard: true,
};

// ---------------------------------------------------------------- statistics
export type Stats = {
  played: number;
  wins: number;
  currentStreak: number;
  maxStreak: number;
  distribution: number[]; // wins in 1..6
  lastPlayed: number; // puzzle number
  lastWon: number;
  lastResult: number | null; // attempts of the last game, null = lost
};

export const EMPTY_STATS: Stats = {
  played: 0,
  wins: 0,
  currentStreak: 0,
  maxStreak: 0,
  distribution: [0, 0, 0, 0, 0, 0],
  lastPlayed: 0,
  lastWon: 0,
  lastResult: null,
};

export function loadStats(): Stats {
  return load<Stats>("stats", EMPTY_STATS);
}

/** Records a finished daily game. Idempotent per puzzle number. */
export function recordDailyResult(number: number, attempts: number | null): Stats {
  const s = loadStats();
  if (s.lastPlayed >= number) return s;
  const next: Stats = { ...s, distribution: [...s.distribution] };
  next.played += 1;
  next.lastPlayed = number;
  next.lastResult = attempts;
  if (attempts !== null) {
    next.wins += 1;
    next.distribution[attempts - 1] += 1;
    next.currentStreak = s.lastWon === number - 1 ? s.currentStreak + 1 : 1;
    next.lastWon = number;
    next.maxStreak = Math.max(next.maxStreak, next.currentStreak);
  } else {
    next.currentStreak = 0;
  }
  save("stats", next);
  return next;
}

/** The streak shown today: it is broken if yesterday's puzzle was not won. */
export function visibleStreak(s: Stats, today: number): number {
  return s.lastWon >= today - 1 ? s.currentStreak : 0;
}
