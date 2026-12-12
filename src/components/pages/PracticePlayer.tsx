"use client";
import { useEffect, useState } from "react";
import { Game } from "@/components/game/Game";
import { load, save } from "@/lib/client/storage";

const LENGTHS = [4, 5, 6, 7];

/** Unlimited practice with a word-length selector (remembered in localStorage). */
export function PracticePlayer() {
  const [len, setLen] = useState<number>(5);
  useEffect(() => {
    const l = load<number>("practice-length", 5);
    if (LENGTHS.includes(l)) setLen(l);
  }, []);
  const choose = (l: number) => {
    setLen(l);
    save("practice-length", l);
  };
  return (
    <div>
      <fieldset className="mb-3 flex justify-center gap-2">
        <legend className="sr-only">Lunghezza della parola</legend>
        {LENGTHS.map((l) => (
          <label key={l} className="cursor-pointer">
            <input type="radio" name="len" value={l} checked={len === l} onChange={() => choose(l)} className="peer sr-only" />
            <span className="block rounded-lg border border-[var(--line)] px-3 py-1.5 text-sm font-semibold peer-checked:border-[var(--brand)] peer-checked:bg-[var(--brand)] peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-[var(--brand)]">
              {l} lettere
            </span>
          </label>
        ))}
      </fieldset>
      <Game key={len} mode="practice" length={len} />
    </div>
  );
}
