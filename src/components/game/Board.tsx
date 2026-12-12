"use client";
import { memo } from "react";
import { STATE_LABEL_IT, type LetterState } from "@/lib/game/core";

export const FLIP_STAGGER = 250;

type Props = {
  length: number;
  guesses: string[];
  evaluations: LetterState[][];
  current: string;
  revealingRow: number | null;
  shakeRow: number | null;
  bounceRow: number | null;
  maxRows?: number;
};

function BoardImpl({ length, guesses, evaluations, current, revealingRow, shakeRow, bounceRow, maxRows = 6 }: Props) {
  const rows = Array.from({ length: maxRows }, (_, r) => {
    if (r < guesses.length) return { letters: guesses[r], ev: evaluations[r], submitted: true };
    if (r === guesses.length) return { letters: current, ev: undefined, submitted: false };
    return { letters: "", ev: undefined, submitted: false };
  });

  return (
    <div className="board" role="grid" aria-label="Griglia di gioco" aria-rowcount={maxRows}>
      {rows.map((row, r) => {
        const label = row.submitted
          ? `Tentativo ${r + 1}: ${[...row.letters].map((c, i) => `${c.toUpperCase()} ${STATE_LABEL_IT[row.ev![i]]}`).join(", ")}`
          : row.letters
            ? `Tentativo ${r + 1} in corso: ${row.letters.toUpperCase()}`
            : `Tentativo ${r + 1}: vuoto`;
        return (
          <div key={r} role="row" aria-label={label} className={`board-row ${shakeRow === r ? "shake" : ""}`}>
            {Array.from({ length }, (_, i) => {
              const ch = row.letters[i] ?? "";
              const state = row.submitted ? row.ev![i] : undefined;
              const flipping = revealingRow === r;
              const bouncing = bounceRow === r;
              const cls = ["tile"];
              if (flipping) cls.push("flip");
              else if (bouncing) cls.push("bounce");
              else if (!row.submitted && ch && i === row.letters.length - 1) cls.push("pop");
              return (
                <div
                  key={`${i}-${!row.submitted && ch ? ch : ""}`}
                  role="gridcell"
                  aria-hidden="true"
                  className={cls.join(" ")}
                  data-filled={ch ? "true" : "false"}
                  data-state={state}
                  style={
                    flipping
                      ? ({ "--d": `${i * FLIP_STAGGER}ms` } as React.CSSProperties)
                      : bouncing
                        ? ({ "--d": `${i * 100}ms` } as React.CSSProperties)
                        : undefined
                  }
                >
                  {ch}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export const Board = memo(BoardImpl);
