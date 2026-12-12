"use client";
import { memo } from "react";
import type { KeyState } from "@/lib/game/core";

const ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["enter", "z", "x", "c", "v", "b", "n", "m", "back"],
];

const STATE_IT: Record<KeyState, string> = {
  correct: "giusta",
  present: "presente",
  absent: "assente",
  unknown: "",
};

function KeyboardImpl({ states, onKey }: { states: Record<string, KeyState>; onKey: (k: string) => void }) {
  return (
    <div className="kbd no-print" role="group" aria-label="Tastiera">
      {ROWS.map((row, r) => (
        <div key={r} className="kbd-row">
          {r === 1 ? <span className="spacer-half" aria-hidden="true" /> : null}
          {row.map((k) => {
            if (k === "enter")
              return (
                <button key={k} type="button" className="key wide" onClick={() => onKey("Enter")} aria-label="Invio">
                  Invio
                </button>
              );
            if (k === "back")
              return (
                <button key={k} type="button" className="key wide" onClick={() => onKey("Backspace")} aria-label="Cancella">
                  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1zm-3.3 10.3-1.4 1.4L13 13.4l-3.3 3.3-1.4-1.4 3.3-3.3-3.3-3.3 1.4-1.4 3.3 3.3 3.3-3.3 1.4 1.4-3.3 3.3z"
                      fill="currentColor"
                    />
                  </svg>
                </button>
              );
            const st = states[k] ?? "unknown";
            return (
              <button
                key={k}
                type="button"
                className="key"
                data-state={st === "unknown" ? undefined : st}
                onClick={() => onKey(k)}
                aria-label={`${k.toUpperCase()}${STATE_IT[st] ? `, ${STATE_IT[st]}` : ""}`}
              >
                {k}
              </button>
            );
          })}
          {r === 1 ? <span className="spacer-half" aria-hidden="true" /> : null}
        </div>
      ))}
    </div>
  );
}

export const Keyboard = memo(KeyboardImpl);
