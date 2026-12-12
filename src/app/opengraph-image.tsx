import { ogImage, OG_SIZE } from "@/lib/seo/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Parolì – Wordle in italiano, la parola del giorno";

export default function Image() {
  return ogImage({ kicker: "Wordle in italiano", title: "Indovina la parola del giorno", tiles: { word: "GIOCO", states: "cpacc" } });
}
