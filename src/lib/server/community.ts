import "server-only";
/**
 * Anonymous community statistics: per daily puzzle we store ONLY counters
 * (games per number of attempts and failures). No IP, no id, no timestamp.
 *
 * Storage: any Upstash-compatible Redis REST API (Vercel KV / Upstash /
 * Netlify + Upstash) configured with KV_REST_API_URL + KV_REST_API_TOKEN
 * (or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).
 * Without them an in-memory store is used (local development only).
 */

export type CommunityStats = {
  number: number;
  played: number;
  solved: number;
  solvedPct: number;
  avgAttempts: number | null;
  distribution: number[]; // index 0..5 => solved in 1..6
  failed: number;
};

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ?? "";
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? "";
const memory = new Map<string, Record<string, number>>();

const key = (n: number) => `paroli:community:${n}`;

async function redis(cmd: (string | number)[]): Promise<unknown> {
  const res = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`KV ${res.status}`);
  const json = (await res.json()) as { result: unknown };
  return json.result;
}

export async function recordResult(n: number, attempts: number | null): Promise<void> {
  const field = attempts === null ? "x" : String(attempts);
  if (!URL_) {
    const h = memory.get(key(n)) ?? {};
    h[field] = (h[field] ?? 0) + 1;
    memory.set(key(n), h);
    return;
  }
  await redis(["HINCRBY", key(n), field, 1]);
}

export async function readStats(n: number): Promise<CommunityStats> {
  let h: Record<string, number> = {};
  if (!URL_) h = memory.get(key(n)) ?? {};
  else {
    const flat = (await redis(["HGETALL", key(n)])) as string[] | null;
    if (Array.isArray(flat)) for (let i = 0; i < flat.length; i += 2) h[flat[i]] = Number(flat[i + 1]);
  }
  const distribution = [1, 2, 3, 4, 5, 6].map((a) => h[String(a)] ?? 0);
  const solved = distribution.reduce((s, x) => s + x, 0);
  const failed = h.x ?? 0;
  const played = solved + failed;
  const sum = distribution.reduce((s, x, i) => s + x * (i + 1), 0);
  return {
    number: n,
    played,
    solved,
    failed,
    solvedPct: played ? Math.round((solved / played) * 1000) / 10 : 0,
    avgAttempts: solved ? Math.round((sum / solved) * 100) / 100 : null,
    distribution,
  };
}
