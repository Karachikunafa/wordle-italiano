import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { CommunityBox } from "@/components/game/CommunityBox";
import { Rich } from "@/components/ui/Rich";
import { getPuzzle } from "@/lib/server/puzzles";
import { todayPuzzleNumber, formatItalianDate } from "@/lib/game/date";
import { definedTermSchema } from "@/lib/seo/schema";
import { pageMeta } from "@/lib/seo/meta";
import { SITE } from "@/config/site";

/**
 * One indexable page per PAST daily word. Today's and future numbers return
 * 404, so no answer can leak through this route. Pages are generated at build
 * time for past puzzles and then incrementally (ISR) as days go by.
 */
export const revalidate = 600;
export const dynamicParams = true;

function pastPuzzle(raw: string) {
  const n = Number(raw);
  if (!/^\d+$/.test(raw) || n >= todayPuzzleNumber()) return null;
  return getPuzzle(n);
}

export function generateStaticParams() {
  const today = todayPuzzleNumber();
  return Array.from({ length: Math.max(0, today - 1) }, (_, i) => ({ numero: String(i + 1) }));
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Unique title ≤ 60 characters. */
function wordTitle(w: string, n: number): string {
  const long = `${w}: significato ed etimologia – parola #${n}`;
  if (long.length + SITE.name.length + 3 <= 60) return `${long} | ${SITE.name}`;
  return long.length <= 60 ? long : `${w}: significato – parola #${n}`;
}

/** Meta description 100–155 chars: the definition first, then what the page offers. */
function wordDescription(w: string, n: number, def?: string): string {
  const base = def ? `${w}: ${def.replace(/\*/g, "").replace(/\s+/g, " ").trim()}` : `${w}, la parola del giorno #${n}.`;
  if (base.length > 152) return base.slice(0, 152).replace(/[\s,;:.]+\S*$/, "") + "…";
  const extras = [` Esempio ed etimologia della parola #${n}.`, " Esempio ed etimologia.", ""];
  return base + (extras.find((e) => base.length + e.length <= 155) ?? "");
}

export async function generateMetadata({ params }: { params: Promise<{ numero: string }> }): Promise<Metadata> {
  const { numero } = await params;
  const p = pastPuzzle(numero);
  if (!p) return { title: "Parola non trovata", robots: { index: false } };
  const w = cap(p.display);
  const desc = wordDescription(w, p.number, p.definition?.definizione);
  return pageMeta({
    title: wordTitle(w, p.number),
    description: desc,
    path: `/parola/${p.number}`,
    image: `/parola/${p.number}/opengraph-image`,
  });
}

export default async function WordPage({ params }: { params: Promise<{ numero: string }> }) {
  const { numero } = await params;
  const p = pastPuzzle(numero);
  if (!p) notFound();
  const today = todayPuzzleNumber();
  const d = p.definition;
  const W = p.display.toUpperCase();

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      {d ? (
        <JsonLd data={definedTermSchema({ word: p.display, definition: d.definizione.replace(/\*/g, ""), number: p.number, url: `/parola/${p.number}` })} />
      ) : null}
      <Breadcrumbs
        items={[
          { name: "Archivio", href: "/archivio" },
          { name: `Parola #${p.number}`, href: `/parola/${p.number}` },
        ]}
      />
      <p className="text-sm font-semibold text-[var(--brand)]">
        Parola del giorno #{p.number} · <time dateTime={p.date}>{formatItalianDate(p.date)}</time>
      </p>
      <h1 className="mt-1 text-[length:var(--step-3)] font-bold">
        {cap(p.display)}: significato, esempio ed etimologia
      </h1>

      <div className="my-6 flex gap-1.5" role="img" aria-label={`La parola ${W}`}>
        {[...W].map((l, i) => (
          <span key={i} className="tile" data-state="correct" style={{ "--tile": "52px" } as React.CSSProperties} aria-hidden="true">
            {l}
          </span>
        ))}
      </div>
      {p.display !== p.word ? (
        <p className="text-sm text-[var(--muted)]">Nel gioco si digita senza accento: {p.word.toUpperCase()}.</p>
      ) : null}

      {d ? (
        <section aria-labelledby="def" className="mt-6 space-y-4">
          <h2 id="def" className="text-[length:var(--step-2)] font-bold">Che cosa significa «{p.display}»?</h2>
          {d.categoria ? <p className="text-sm italic text-[var(--muted)]">{d.categoria}</p> : null}
          <p className="text-lg">
            <Rich text={d.definizione} />
          </p>
          <h2 className="text-[length:var(--step-1)] font-bold">Esempio d&apos;uso</h2>
          <blockquote className="border-l-4 border-[var(--brand)] pl-4 text-lg italic">«{d.esempio}»</blockquote>
          {d.etimologia ? (
            <>
              <h2 className="text-[length:var(--step-1)] font-bold">Etimologia</h2>
              <p>
                <Rich text={d.etimologia} />
              </p>
            </>
          ) : null}
        </section>
      ) : null}

      <section aria-labelledby="com" className="card mt-8 p-5">
        <h2 id="com" className="text-[length:var(--step-1)] font-bold">Come è andata alla community</h2>
        <CommunityBox number={p.number} />
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={`/archivio?gioca=${p.number}`} className="rounded-xl bg-[var(--brand)] px-5 py-3 font-semibold text-white">
          Gioca questa parola
        </Link>
        <Link href="/" className="rounded-xl border border-[var(--line)] px-5 py-3 font-semibold">
          Gioca la parola di oggi
        </Link>
      </div>

      <nav aria-label="Parole vicine" className="mt-10 flex justify-between gap-4 border-t border-[var(--line)] pt-4 text-sm">
        {p.number > 1 ? (
          <Link href={`/parola/${p.number - 1}`} className="font-semibold underline">← Parola #{p.number - 1}</Link>
        ) : <span />}
        {p.number + 1 < today ? (
          <Link href={`/parola/${p.number + 1}`} className="font-semibold underline">Parola #{p.number + 1} →</Link>
        ) : (
          <Link href="/soluzione-di-oggi" className="font-semibold underline">Soluzione di oggi →</Link>
        )}
      </nav>
      <p className="mt-6 text-xs text-[var(--muted)]">
        Definizione, esempio ed etimologia sono scritti dalla redazione di {SITE.name}. Leggi la nostra{" "}
        <Link href="/politica-editoriale" className="underline">politica editoriale</Link>.
      </p>
    </article>
  );
}
