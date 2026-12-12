import "server-only";
/**
 * Daily puzzle schedule. SERVER ONLY: the answer list never reaches the
 * browser bundle. The client asks /api/puzzle, which refuses future numbers.
 */
import answers from "../../../data/answers-it.json";
import definitions from "../../../data/definitions-it.json";
import accents from "../../../data/accents-it.json";
import { scheduleIndex } from "@/lib/game/schedule";
import { dateForPuzzleNumber, todayPuzzleNumber } from "@/lib/game/date";

export type Definition = {
  parola: string;
  categoria?: string;
  definizione: string;
  esempio: string;
  etimologia?: string;
};

export type Puzzle = {
  number: number;
  date: string;
  word: string; // normalised (no accents)
  display: string; // accented spelling when relevant
  definition: Definition | null;
};

const ANSWERS = answers as string[];
const DEFS = definitions as Record<string, Definition>;
const ACCENTS = accents as Record<string, string>;

/**
 * Seed for the shuffle. Set PUZZLE_SEED in production (secret) so the schedule
 * cannot be recomputed from the public source code.
 */
const SEED = process.env.PUZZLE_SEED ?? "paroli-dev-seed";

export function answerForNumber(n: number): string {
  return ANSWERS[scheduleIndex(n, ANSWERS.length, SEED)];
}

export function displayFor(word: string): string {
  return DEFS[word]?.parola ?? ACCENTS[word] ?? word;
}

export function definitionFor(word: string): Definition | null {
  return DEFS[word] ?? null;
}

/** Returns null for numbers < 1 or in the future (Europe/Rome). */
export function getPuzzle(n: number, now: Date = new Date()): Puzzle | null {
  if (!Number.isInteger(n) || n < 1 || n > todayPuzzleNumber(now)) return null;
  const word = answerForNumber(n);
  return { number: n, date: dateForPuzzleNumber(n), word, display: displayFor(word), definition: definitionFor(word) };
}

/** Past and present puzzles, newest first. */
export function listPuzzles(now: Date = new Date()): Puzzle[] {
  const today = todayPuzzleNumber(now);
  const out: Puzzle[] = [];
  for (let n = today; n >= 1; n--) out.push(getPuzzle(n, now)!);
  return out;
}

export const ANSWER_COUNT = ANSWERS.length;
