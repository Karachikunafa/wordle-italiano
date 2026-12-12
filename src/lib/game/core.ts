/**
 * Pure game logic shared by client and server. No DOM, no storage.
 */

export type LetterState = "correct" | "present" | "absent";
export type KeyState = LetterState | "unknown";

/** Strip accents and anything that is not a-z. "Città" -> "citta". */
export function normalizeWord(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}

/** Normalise a single typed key; returns "" if it is not a letter. */
export function normalizeKey(key: string): string {
  if (key.length !== 1) return "";
  const n = normalizeWord(key);
  return n.length === 1 ? n : "";
}

/**
 * Standard two-pass evaluation.
 * Pass 1 marks exact matches and counts the remaining answer letters.
 * Pass 2 marks "present" only while unmatched copies of that letter remain.
 * So for answer "ALLEA" and guess "LLAMA": L(present) L(correct) A(present) M(absent) A(correct).
 */
export function evaluateGuess(guess: string, answer: string): LetterState[] {
  const g = normalizeWord(guess);
  const a = normalizeWord(answer);
  if (g.length !== a.length) throw new Error("Lunghezze diverse");
  const result: LetterState[] = new Array(g.length).fill("absent");
  const remaining = new Map<string, number>();
  for (let i = 0; i < a.length; i++) {
    if (g[i] === a[i]) result[i] = "correct";
    else remaining.set(a[i], (remaining.get(a[i]) ?? 0) + 1);
  }
  for (let i = 0; i < g.length; i++) {
    if (result[i] === "correct") continue;
    const left = remaining.get(g[i]) ?? 0;
    if (left > 0) {
      result[i] = "present";
      remaining.set(g[i], left - 1);
    }
  }
  return result;
}

const RANK: Record<KeyState, number> = { unknown: 0, absent: 1, present: 2, correct: 3 };

/** Best-known state per letter for keyboard colouring. */
export function keyStates(guesses: string[], evaluations: LetterState[][]): Record<string, KeyState> {
  const out: Record<string, KeyState> = {};
  guesses.forEach((guess, gi) => {
    const ev = evaluations[gi];
    if (!ev) return;
    for (let i = 0; i < guess.length; i++) {
      const k = guess[i];
      const cur = out[k] ?? "unknown";
      if (RANK[ev[i]] > RANK[cur]) out[k] = ev[i];
    }
  });
  return out;
}

/**
 * Hard mode: every revealed hint must be reused.
 * Returns an Italian error message or null if the guess is allowed.
 */
export function hardModeViolation(guess: string, guesses: string[], evaluations: LetterState[][]): string | null {
  const g = normalizeWord(guess);
  for (let gi = 0; gi < guesses.length; gi++) {
    const prev = guesses[gi];
    const ev = evaluations[gi];
    // Greens first: position-specific.
    for (let i = 0; i < prev.length; i++) {
      if (ev[i] === "correct" && g[i] !== prev[i]) {
        return `La ${i + 1}ª lettera deve essere ${prev[i].toUpperCase()}`;
      }
    }
    // Yellows (and greens) by count: the guess must contain at least as many copies.
    const needed = new Map<string, number>();
    for (let i = 0; i < prev.length; i++) {
      if (ev[i] === "correct" || ev[i] === "present") needed.set(prev[i], (needed.get(prev[i]) ?? 0) + 1);
    }
    for (const [letter, count] of needed) {
      const have = g.split("").filter((c) => c === letter).length;
      if (have < count) return `La parola deve contenere ${letter.toUpperCase()}`;
    }
  }
  return null;
}

export const STATE_LABEL_IT: Record<LetterState, string> = {
  correct: "nella posizione giusta",
  present: "presente ma in un'altra posizione",
  absent: "assente",
};

/** Screen-reader sentence, e.g. "C nella posizione giusta, A assente, …". */
export function describeRow(guess: string, ev: LetterState[]): string {
  return guess
    .split("")
    .map((c, i) => `${c.toUpperCase()} ${STATE_LABEL_IT[ev[i]]}`)
    .join(", ");
}

export const EMOJI: Record<LetterState, string> = { correct: "🟩", present: "🟨", absent: "⬜" };
export const EMOJI_CB: Record<LetterState, string> = { correct: "🟧", present: "🟦", absent: "⬜" };

export function emojiGrid(evaluations: LetterState[][], colorblind = false): string {
  const map = colorblind ? EMOJI_CB : EMOJI;
  return evaluations.map((row) => row.map((s) => map[s]).join("")).join("\n");
}

export function shareText(opts: {
  brand: string;
  label: string;
  won: boolean;
  attempts: number;
  maxAttempts: number;
  hard: boolean;
  evaluations: LetterState[][];
  colorblind: boolean;
  url: string;
}): string {
  const score = opts.won ? `${opts.attempts}/${opts.maxAttempts}` : `X/${opts.maxAttempts}`;
  return `${opts.brand} ${opts.label} ${score}${opts.hard ? "*" : ""}\n\n${emojiGrid(opts.evaluations, opts.colorblind)}\n\n${opts.url}`;
}
