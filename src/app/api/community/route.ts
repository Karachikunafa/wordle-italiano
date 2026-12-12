import { readStats, recordResult } from "@/lib/server/community";
import { todayPuzzleNumber } from "@/lib/game/date";

export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "public, max-age=30, s-maxage=60", "X-Robots-Tag": "noindex" };

/** GET /api/community?n=12 -> aggregate, anonymous stats for puzzle #12. */
export async function GET(req: Request) {
  const n = Number(new URL(req.url).searchParams.get("n"));
  if (!Number.isInteger(n) || n < 1 || n > todayPuzzleNumber()) {
    return Response.json({ error: "Numero non valido" }, { status: 400 });
  }
  try {
    return Response.json(await readStats(n), { headers });
  } catch {
    return Response.json({ error: "Statistiche non disponibili" }, { status: 503 });
  }
}

/**
 * POST /api/community  { n: number, attempts: 1..6 | null }
 * Accepted only for today's (or yesterday's, for late finishers) daily puzzle.
 * Nothing that identifies the player is read or stored.
 */
export async function POST(req: Request) {
  let body: { n?: unknown; attempts?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "JSON non valido" }, { status: 400 });
  }
  const n = Number(body.n);
  const today = todayPuzzleNumber();
  if (!Number.isInteger(n) || n < today - 1 || n > today) {
    return Response.json({ error: "Numero non valido" }, { status: 400 });
  }
  const attempts = body.attempts === null ? null : Number(body.attempts);
  if (attempts !== null && !(Number.isInteger(attempts) && attempts >= 1 && attempts <= 6)) {
    return Response.json({ error: "Tentativi non validi" }, { status: 400 });
  }
  try {
    await recordResult(n, attempts);
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Non salvato" }, { status: 503 });
  }
}
