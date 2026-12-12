"use client";
import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Game } from "./Game";

/** Plays /archivio?gioca=N for past puzzles only. */
export function ArchivePlayer({ today }: { today: number }) {
  const params = useSearchParams();
  const raw = params.get("gioca");
  const n = raw && /^\d+$/.test(raw) ? Number(raw) : null;
  const ref = useRef<HTMLElement>(null);
  const valid = n !== null && n >= 1 && n < today;

  useEffect(() => {
    if (valid) ref.current?.scrollIntoView({ block: "start" });
  }, [valid, n]);

  if (n === null) return null;
  if (!valid)
    return (
      <p className="mt-6 rounded-xl border border-[var(--line)] p-4" role="alert">
        Questa parola non è ancora nell&apos;archivio. <Link href="/" className="underline">Gioca la parola di oggi</Link>.
      </p>
    );
  return (
    <section ref={ref} aria-labelledby="arch-h" className="mt-6 scroll-mt-16 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-2 py-4">
      <h2 id="arch-h" className="mb-3 text-center text-lg font-bold">Parola #{n} dall&apos;archivio</h2>
      <Game key={n} mode="archive" archiveNumber={n} />
    </section>
  );
}
