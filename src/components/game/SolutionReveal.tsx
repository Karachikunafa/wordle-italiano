"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchPuzzle, type ClientPuzzle } from "@/lib/client/puzzle";
import { Countdown } from "./StatsPanel";
import { formatItalianDate, msUntilRomeMidnight } from "@/lib/game/date";
import { Rich } from "@/components/ui/Rich";

const VOWELS = new Set(["a", "e", "i", "o", "u"]);

/**
 * Static shell + client-side daily update: the answer is fetched at runtime,
 * so no answer is ever baked into the HTML.
 */
export function SolutionReveal() {
  const [p, setP] = useState<ClientPuzzle | null>(null);
  const [err, setErr] = useState(false);
  const [step, setStep] = useState(0); // 0 none, 1 first letter, 2 vowels, 3 definition, 4 word

  useEffect(() => {
    let timer: number;
    const load = () =>
      fetchPuzzle()
        .then((x) => {
          setP(x);
          setStep(0);
          timer = window.setTimeout(load, msUntilRomeMidnight() + 2000); // refresh after midnight
        })
        .catch(() => setErr(true));
    void load();
    return () => window.clearTimeout(timer);
  }, []);

  if (err) return <p className="mt-6 rounded-xl border border-[var(--line)] p-4" role="alert">Impossibile caricare la soluzione. Riprova tra poco.</p>;
  if (!p) return <p className="mt-6 text-[var(--muted)]">Caricamento della parola di oggi…</p>;

  const vowels = [...p.word].filter((c) => VOWELS.has(c)).length;
  const hints = [
    { label: "Prima lettera", value: <>La parola inizia con <strong>{p.word[0].toUpperCase()}</strong>.</> },
    { label: "Numero di vocali", value: <>Contiene <strong>{vowels}</strong> {vowels === 1 ? "vocale" : "vocali"} (contando anche le ripetute).</> },
    {
      label: "Definizione",
      value: p.definition ? <Rich text={p.definition.definizione.replace(/^(Plurale|Femminile) di \*[^*]+\*:\s*/, "")} /> : "Definizione non disponibile.",
    },
  ];

  return (
    <section aria-labelledby="oggi" className="card mt-6 p-5">
      <h2 id="oggi" className="text-[length:var(--step-1)] font-bold">
        Parola #{p.number} del {formatItalianDate(p.date)}
      </h2>
      <ol className="mt-4 space-y-3">
        {hints.map((h, i) => (
          <li key={h.label} className="rounded-xl border border-[var(--line)] p-3">
            <p className="text-sm font-bold">Indizio {i + 1}: {h.label}</p>
            {step > i ? (
              <p className="mt-1">{h.value}</p>
            ) : step === i ? (
              <button type="button" onClick={() => setStep(i + 1)} className="mt-2 rounded-lg bg-[var(--ink)] px-3 py-1.5 text-sm font-semibold text-[var(--surface)]">
                Mostra indizio
              </button>
            ) : (
              <p className="mt-1 text-sm text-[var(--muted)]">Apri prima l&apos;indizio precedente.</p>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-5 rounded-xl bg-[var(--surface)] p-4 text-center">
        <p className="text-sm font-bold uppercase tracking-wide text-[var(--muted)]">La soluzione</p>
        <p
          className={`spoiler font-display text-4xl font-bold tracking-widest ${step >= 4 ? "revealed" : ""}`}
          aria-hidden={step < 4}
        >
          {step >= 4 ? p.display.toUpperCase() : "•••••".slice(0, p.word.length)}
        </p>
        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep(4)}
            disabled={step < 3}
            className="mt-3 rounded-xl bg-[var(--brand)] px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            {step < 3 ? "Usa prima i tre indizi" : "Mostra la soluzione"}
          </button>
        ) : (
          <p className="mt-2 text-sm" aria-live="polite">
            La soluzione di oggi è <strong>{p.display.toUpperCase()}</strong>.{" "}
            {p.definition ? <>«{p.definition.esempio}»</> : null}
          </p>
        )}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 sm:items-center">
        <Countdown />
        <div className="flex flex-col gap-2 text-center text-sm">
          <Link href="/" className="rounded-xl bg-[var(--brand)] px-4 py-2 font-semibold text-white">Torna al gioco</Link>
          {p.number > 1 ? (
            <Link href={`/parola/${p.number - 1}`} className="underline">Soluzione di ieri (parola #{p.number - 1})</Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
