"use client";
import { decodeText, encodeText } from "@/lib/game/codec";
import { normalizeWord } from "@/lib/game/core";

export type Definition = {
  parola: string;
  categoria?: string;
  definizione: string;
  esempio: string;
  etimologia?: string;
};

export type ClientPuzzle = {
  number: number;
  date: string;
  today: number;
  word: string;
  display: string;
  definition: Definition | null;
};

/** Fetches today's (no n) or a past puzzle. Future numbers are refused by the server. */
export async function fetchPuzzle(n?: number): Promise<ClientPuzzle> {
  const res = await fetch(n ? `/api/puzzle?n=${n}` : "/api/puzzle", { cache: "no-store" });
  if (!res.ok) throw new Error(res.status === 404 ? "not-found" : "network");
  const j = (await res.json()) as { number: number; date: string; today: number; w: string; d: string };
  const salt = String(j.number);
  const word = decodeText(j.w, salt) ?? "";
  const meta = JSON.parse(decodeText(j.d, salt) ?? "{}") as { display?: string; definition?: Definition | null };
  return { number: j.number, date: j.date, today: j.today, word, display: meta.display ?? word, definition: meta.definition ?? null };
}

const validCache = new Map<number, Promise<Set<string>>>();

/** Accepted guesses for a word length, fetched lazily (kept out of the JS bundle). */
export function loadValid(length: number): Promise<Set<string>> {
  let p = validCache.get(length);
  if (!p) {
    p = fetch(`/data/valid-${length}.json`)
      .then((r) => r.json() as Promise<string[]>)
      .then((list) => new Set(list));
    p.catch(() => validCache.delete(length));
    validCache.set(length, p);
  }
  return p;
}

export async function loadPractice(length: number): Promise<string[]> {
  const r = await fetch(`/data/practice-${length}.json`);
  return (await r.json()) as string[];
}

// ------------------------------------------------------------------ Duello
export type Duel = { word: string; from: string };

export function encodeDuel(d: Duel): string {
  return encodeText(JSON.stringify({ w: normalizeWord(d.word), f: d.from.trim().slice(0, 20) }), "duello");
}

export function decodeDuel(code: string): Duel | null {
  const raw = decodeText(code, "duello");
  if (!raw) return null;
  try {
    const j = JSON.parse(raw) as { w?: string; f?: string };
    const word = normalizeWord(j.w ?? "");
    if (word.length < 4 || word.length > 7) return null;
    return { word, from: (j.f ?? "").slice(0, 20) };
  } catch {
    return null;
  }
}
