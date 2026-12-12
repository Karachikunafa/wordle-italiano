/**
 * Deterministic daily-word selection: a seeded Fisher–Yates permutation of the
 * answer indices. Every cycle through the list uses a new permutation, so the
 * order never repeats and no word repeats inside a cycle.
 * Pure function (no data import) so it can be unit-tested.
 */

/** 32-bit string hash (FNV-1a). */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32 PRNG. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cache = new Map<string, number[]>();

export function permutation(length: number, seed: string): number[] {
  const key = `${length}:${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const rnd = mulberry32(hashString(seed));
  const order = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  cache.set(key, order);
  return order;
}

/** Index into the answer list for puzzle number n (1-based). */
export function scheduleIndex(n: number, length: number, seed: string): number {
  const zero = n - 1;
  const cycle = Math.floor(zero / length);
  return permutation(length, `${seed}#${cycle}`)[zero % length];
}
