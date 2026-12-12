import { STATE_LABEL_IT, type LetterState } from "@/lib/game/core";

const MAP: Record<string, LetterState> = { c: "correct", p: "present", a: "absent" };

/**
 * Static example row, used in articles (<Tiles word="CARTE" states="cpaaa" />),
 * the tutorial and the homepage "Come si gioca" section.
 */
export function Tiles({ word, states, animate = false }: { word: string; states: string; animate?: boolean }) {
  const letters = [...word.toUpperCase()];
  const label = letters.map((l, i) => `${l} ${STATE_LABEL_IT[MAP[states[i]] ?? "absent"]}`).join(", ");
  return (
    <div className="not-prose my-4 flex gap-1.5" role="img" aria-label={`Esempio: ${word.toUpperCase()} — ${label}`}>
      {letters.map((l, i) => (
        <span
          key={i}
          className={`tile small ${animate ? "flip" : ""}`}
          data-state={MAP[states[i]] ?? "absent"}
          style={animate ? { animationDelay: `${i * 180}ms` } : undefined}
          aria-hidden="true"
        >
          {l}
        </span>
      ))}
    </div>
  );
}
