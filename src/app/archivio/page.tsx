import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ArchivePlayer } from "@/components/game/ArchivePlayer";
import { todayPuzzleNumber, dateForPuzzleNumber, formatItalianDate } from "@/lib/game/date";
import { pageMeta } from "@/lib/seo/meta";
import { SITE } from "@/config/site";

export const revalidate = 600;

export const metadata: Metadata = pageMeta({
  title: `Archivio delle parole del giorno | ${SITE.name}`,
  description: "Tutte le parole del giorno passate: rigioca ogni partita o leggi definizione, esempio ed etimologia di ciascuna parola.",
  path: "/archivio",
});

export default function ArchivePage() {
  const today = todayPuzzleNumber();
  // Only past puzzles: today's word is never listed here.
  const past = Array.from({ length: Math.max(0, today - 1) }, (_, i) => today - 1 - i);
  const byMonth = new Map<string, number[]>();
  for (const n of past) {
    const d = dateForPuzzleNumber(n);
    const key = d.slice(0, 7);
    byMonth.set(key, [...(byMonth.get(key) ?? []), n]);
  }
  const monthName = (ym: string) =>
    new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${ym}-15T12:00:00Z`));

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ name: "Archivio", href: "/archivio" }]} />
      <h1 className="text-[length:var(--step-3)] font-bold">Archivio delle parole del giorno</h1>
      <p className="mt-2 max-w-2xl text-[var(--muted)]">
        Qui trovi tutte le parole dei giorni passati, dalla #1 a oggi. Puoi rigiocarle (non contano nelle statistiche) oppure
        aprire la scheda con definizione, esempio ed etimologia. La parola di oggi la trovi solo nel{" "}
        <Link href="/" className="underline">gioco</Link> e, con gli indizi, nella pagina{" "}
        <Link href="/soluzione-di-oggi" className="underline">soluzione di oggi</Link>.
      </p>

      <Suspense fallback={null}>
        <ArchivePlayer today={today} />
      </Suspense>

      {past.length === 0 ? (
        <p className="mt-8">L&apos;archivio si riempirà a partire da domani.</p>
      ) : (
        [...byMonth.entries()].map(([ym, nums]) => (
          <section key={ym} aria-labelledby={`m-${ym}`} className="mt-10">
            <h2 id={`m-${ym}`} className="mb-3 text-[length:var(--step-2)] font-bold capitalize">{monthName(ym)}</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {nums.map((n) => (
                <li key={n} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-2.5">
                  <span>
                    <strong>#{n}</strong>{" "}
                    <span className="text-sm text-[var(--muted)]">{formatItalianDate(dateForPuzzleNumber(n))}</span>
                  </span>
                  <span className="flex gap-2 text-sm">
                    <Link href={`/archivio?gioca=${n}`} className="rounded-lg bg-[var(--brand)] px-3 py-1 font-semibold text-white" scroll={false}>
                      Gioca
                    </Link>
                    <Link href={`/parola/${n}`} className="rounded-lg border border-[var(--line)] px-3 py-1 font-semibold" aria-label={`Significato della parola numero ${n}`}>
                      Parola #{n}
                    </Link>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
