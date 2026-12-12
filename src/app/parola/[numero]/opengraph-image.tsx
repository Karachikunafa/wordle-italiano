import { getPuzzle } from "@/lib/server/puzzles";
import { todayPuzzleNumber } from "@/lib/game/date";
import { ogImage, OG_SIZE } from "@/lib/seo/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "La parola del giorno";
export const revalidate = 600;

export default async function Image({ params }: { params: Promise<{ numero: string }> }) {
  const { numero } = await params;
  const n = Number(numero);
  // Never render today's or a future word.
  const p = Number.isInteger(n) && n < todayPuzzleNumber() ? getPuzzle(n) : null;
  if (!p) return ogImage({ kicker: "Archivio", title: "Le parole del giorno" });
  return ogImage({
    kicker: `Parola del giorno #${p.number}`,
    title: `${p.display.toUpperCase()}: significato ed etimologia`,
    tiles: { word: p.word, states: "c".repeat(p.word.length) },
  });
}
