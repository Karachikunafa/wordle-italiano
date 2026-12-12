"use client";
/**
 * Local leaderboard ("Classifica"), stored only in this browser.
 * Several people sharing a device (family, classroom PC) each pick a nickname;
 * every finished daily game is recorded for the active player.
 */
import { load, save } from "./storage";

export type LeaderboardEntry = {
  nick: string;
  number: number; // daily puzzle number
  attempts: number | null; // null = not solved
  ms: number; // time from first guess to the end
  hard: boolean;
  at: string; // ISO date the game ended
};

export type LeaderboardData = {
  active: string;
  players: string[];
  entries: LeaderboardEntry[];
};

const EMPTY: LeaderboardData = { active: "", players: [], entries: [] };
const KEY = "leaderboard";
const MAX_ENTRIES = 2000;

export function loadLeaderboard(): LeaderboardData {
  const d = load<LeaderboardData>(KEY, EMPTY);
  return { active: d.active ?? "", players: d.players ?? [], entries: d.entries ?? [] };
}

export function cleanNick(nick: string): string {
  return nick.replace(/\s+/g, " ").trim().slice(0, 20);
}

export function setActivePlayer(nick: string): LeaderboardData {
  const d = loadLeaderboard();
  const n = cleanNick(nick);
  if (!n) return d;
  const players = d.players.includes(n) ? d.players : [...d.players, n];
  const next = { ...d, active: n, players };
  save(KEY, next);
  return next;
}

export function removePlayer(nick: string): LeaderboardData {
  const d = loadLeaderboard();
  const next = {
    active: d.active === nick ? "" : d.active,
    players: d.players.filter((p) => p !== nick),
    entries: d.entries.filter((e) => e.nick !== nick),
  };
  save(KEY, next);
  return next;
}

/** Adds the result for the active player (one entry per player per puzzle). */
export function recordLeaderboard(entry: Omit<LeaderboardEntry, "nick" | "at">): LeaderboardData {
  const d = loadLeaderboard();
  if (!d.active) return d;
  if (d.entries.some((e) => e.nick === d.active && e.number === entry.number)) return d;
  const entries = [...d.entries, { ...entry, nick: d.active, at: new Date().toISOString() }].slice(-MAX_ENTRIES);
  const next = { ...d, entries };
  save(KEY, next);
  return next;
}

/** Points: 6 for a first-try win … 1 for a win in six, 0 for a loss; +1 in hard mode. */
export function points(e: LeaderboardEntry): number {
  if (e.attempts === null) return 0;
  return 7 - e.attempts + (e.hard ? 1 : 0);
}

export type PlayerRow = {
  nick: string;
  games: number;
  wins: number;
  points: number;
  avgAttempts: number | null;
  bestStreak: number;
  bestTimeMs: number | null;
};

export function standings(d: LeaderboardData): PlayerRow[] {
  return d.players
    .map((nick) => {
      const es = d.entries.filter((e) => e.nick === nick).sort((a, b) => a.number - b.number);
      const wins = es.filter((e) => e.attempts !== null);
      let best = 0;
      let cur = 0;
      let prev = -2;
      for (const e of es) {
        if (e.attempts !== null) {
          cur = e.number === prev + 1 ? cur + 1 : 1;
          best = Math.max(best, cur);
        } else cur = 0;
        prev = e.number;
      }
      return {
        nick,
        games: es.length,
        wins: wins.length,
        points: es.reduce((s, e) => s + points(e), 0),
        avgAttempts: wins.length ? Math.round((wins.reduce((s, e) => s + (e.attempts ?? 0), 0) / wins.length) * 100) / 100 : null,
        bestStreak: best,
        bestTimeMs: wins.length ? Math.min(...wins.map((e) => e.ms)) : null,
      };
    })
    .sort((a, b) => b.points - a.points || b.wins - a.wins || (a.avgAttempts ?? 9) - (b.avgAttempts ?? 9));
}

/** Results of a single puzzle, best first (fewest attempts, then fastest). */
export function resultsFor(d: LeaderboardData, number: number): LeaderboardEntry[] {
  return d.entries
    .filter((e) => e.number === number)
    .sort((a, b) => (a.attempts ?? 9) - (b.attempts ?? 9) || a.ms - b.ms);
}

export function exportLeaderboard(): string {
  return JSON.stringify(loadLeaderboard(), null, 2);
}

export function importLeaderboard(json: string): LeaderboardData {
  const parsed = JSON.parse(json) as Partial<LeaderboardData>;
  if (!Array.isArray(parsed.players) || !Array.isArray(parsed.entries)) throw new Error("File non valido");
  const entries = parsed.entries
    .filter((e): e is LeaderboardEntry => !!e && typeof e.nick === "string" && Number.isInteger(e.number))
    .map((e) => ({ ...e, nick: cleanNick(e.nick) }));
  const next: LeaderboardData = {
    active: typeof parsed.active === "string" ? cleanNick(parsed.active) : "",
    players: [...new Set(parsed.players.map((p) => cleanNick(String(p))).filter(Boolean))],
    entries,
  };
  save(KEY, next);
  return next;
}

export function resetLeaderboard(): LeaderboardData {
  save(KEY, EMPTY);
  return EMPTY;
}

export function formatDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  const m = Math.floor(s / 60);
  return m ? `${m}′ ${String(s % 60).padStart(2, "0")}″` : `${s}″`;
}
