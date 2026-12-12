import { getPuzzle } from "@/lib/server/puzzles";
import { todayPuzzleNumber, msUntilRomeMidnight } from "@/lib/game/date";
import { encodeText } from "@/lib/game/codec";

export const dynamic = "force-dynamic";

/**
 * GET /api/puzzle            -> today's puzzle (Europe/Rome)
 * GET /api/puzzle?n=12       -> past puzzle #12
 * Future numbers return 404: answers are never served ahead of time.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const today = todayPuzzleNumber();
  const raw = url.searchParams.get("n");
  const n = raw === null ? today : Number(raw);
  const puzzle = Number.isInteger(n) ? getPuzzle(n) : null;
  if (!puzzle) {
    return Response.json({ error: "Parola non disponibile" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  const salt = String(puzzle.number);
  const body = {
    number: puzzle.number,
    date: puzzle.date,
    today,
    length: puzzle.word.length,
    // Encoded so the network tab does not spoil it at a glance.
    w: encodeText(puzzle.word, salt),
    d: encodeText(JSON.stringify({ display: puzzle.display, definition: puzzle.definition }), salt),
  };
  // Today's puzzle is cacheable at the edge until midnight in Rome; past ones forever.
  const maxAge = puzzle.number === today ? Math.max(60, Math.floor(msUntilRomeMidnight() / 1000) - 5) : 31536000;
  return Response.json(body, {
    headers: { "Cache-Control": `public, max-age=60, s-maxage=${maxAge}`, "X-Robots-Tag": "noindex" },
  });
}
