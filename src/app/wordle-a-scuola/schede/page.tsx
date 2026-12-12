import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { pageMeta } from "@/lib/seo/meta";
import { SITE } from "@/config/site";

export const metadata: Metadata = pageMeta({
  title: `Schede Wordle da stampare per la scuola (PDF) | ${SITE.name}`,
  description: "Cinque schede PDF gratuite per giocare con le parole in classe: griglie vuote, primaria, logica, definizioni e italiano L2. Con soluzioni.",
  path: "/wordle-a-scuola/schede",
});

const SCHEDE = [
  {
    file: "scheda-1-griglie-vuote.pdf",
    title: "Scheda 1 – Griglie vuote per giocare in classe",
    level: "Tutte le classi",
    text: "Quattro griglie 5×6 per la sfida a squadre o il Duello tra gruppi, più un esempio svolto e un alfabeto da spuntare.",
  },
  {
    file: "scheda-2-primaria.pdf",
    title: "Scheda 2 – Indovina la parola (primaria)",
    level: "Scuola primaria",
    text: "Sei parole di 4 lettere con un indizio a parole e un primo tentativo colorato da cui ragionare.",
  },
  {
    file: "scheda-3-deduzione-secondaria.pdf",
    title: "Scheda 3 – Deduzione e logica (secondaria)",
    level: "Scuola secondaria",
    text: "Sei esercizi a 6 lettere: dai colori di due tentativi si scopre quale delle quattro parole proposte è quella giusta.",
  },
  {
    file: "scheda-4-parole-e-definizioni.pdf",
    title: "Scheda 4 – Parole e definizioni",
    level: "Primaria e secondaria",
    text: "Otto parole da collegare alla definizione, una frase da scrivere e una piccola sfida sul numero di lettere.",
  },
  {
    file: "scheda-5-italiano-l2.pdf",
    title: "Scheda 5 – Italiano L2 (A2–B2)",
    level: "Italiano per stranieri",
    text: "Frasi da completare con l'aiuto di un tentativo colorato e un mini glossario con le parole utili per giocare.",
  },
];

export default function SchedePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs
        items={[
          { name: "Wordle a scuola", href: "/blog/wordle-a-scuola" },
          { name: "Schede da stampare", href: "/wordle-a-scuola/schede" },
        ]}
      />
      <h1 className="text-[length:var(--step-3)] font-bold">Schede da stampare per giocare con le parole a scuola</h1>
      <p className="mt-3">
        <strong>In breve:</strong> cinque schede PDF gratuite in formato A4, pensate per livelli diversi. Ogni scheda ha le
        soluzioni nell&apos;ultima pagina, così puoi stamparle a parte. Le caselle verdi hanno anche una barra e quelle gialle un
        punto, quindi le schede funzionano anche in bianco e nero.
      </p>
      <ul className="mt-8 space-y-4">
        {SCHEDE.map((s) => (
          <li key={s.file} className="card p-5">
            <p className="text-sm font-semibold text-[var(--brand)]">{s.level}</p>
            <h2 className="mt-1 text-[length:var(--step-1)] font-bold">{s.title}</h2>
            <p className="mt-1">{s.text}</p>
            <a
              href={`/schede/${s.file}`}
              download
              className="mt-3 inline-block rounded-lg bg-[var(--brand)] px-4 py-2 font-semibold text-white"
              aria-label={`Scarica ${s.title} (PDF)`}
            >
              Scarica il PDF
            </a>
          </li>
        ))}
      </ul>
      <section className="mt-10 space-y-3">
        <h2 className="text-[length:var(--step-2)] font-bold">Come usarle in classe?</h2>
        <p>
          Trovi otto attività già pronte, con tempi e obiettivi, nella guida{" "}
          <Link href="/blog/wordle-a-scuola" className="underline">Wordle in classe</Link>. Per la parte al computer puoi usare la{" "}
          <Link href="/gioca-illimitato" className="underline">modalità illimitata</Link> (anche a 4 lettere per i più piccoli) e il{" "}
          <Link href="/duello" className="underline">Duello</Link> per le sfide tra gruppi.
        </p>
        <p className="text-sm text-[var(--muted)]">
          Le schede si possono stampare e fotocopiare liberamente per uso didattico non commerciale. Per segnalazioni o richieste
          scrivi a <a href={`mailto:${SITE.contactEmail}`} className="underline">{SITE.contactEmail}</a>.
        </p>
      </section>
    </div>
  );
}
