"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Game } from "@/components/game/Game";
import { encodeDuel, loadValid } from "@/lib/client/puzzle";
import { normalizeWord } from "@/lib/game/core";
import { SITE } from "@/config/site";
import { useApp } from "@/components/providers/AppProviders";

/** /duello: create a challenge link, or play one from ?s=… */
export function DuelPlayer() {
  const code = useSearchParams().get("s");
  if (code) {
    return (
      <div>
        <Game key={code} mode="duel" duelCode={code} />
        <p className="mt-6 text-center text-sm">
          <Link href="/duello" className="underline">Crea la tua sfida</Link>
        </p>
      </div>
    );
  }
  return <DuelCreator />;
}

function DuelCreator() {
  const { toast } = useApp();
  const [word, setWord] = useState("");
  const [from, setFrom] = useState("");
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLink("");
    const w = normalizeWord(word);
    if (!/^[a-z]{4,7}$/.test(w)) return setError("La parola deve avere da 4 a 7 lettere, senza spazi né numeri.");
    setBusy(true);
    try {
      const valid = await loadValid(w.length);
      if (!valid.has(w)) return setError("Parola non presente nell'elenco: scegline un'altra.");
      setLink(`${SITE.url}/duello?s=${encodeDuel({ word: w, from: from || "Un amico" })}`);
    } catch {
      setError("Impossibile verificare la parola. Riprova.");
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    const text = `Ti sfido su ${SITE.name}: indovina la mia parola!`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: SITE.name, text, url: link });
      else {
        await navigator.clipboard.writeText(`${text} ${link}`);
        toast("Link copiato negli appunti");
      }
    } catch {
      /* share sheet dismissed */
    }
  }

  return (
    <form onSubmit={create} className="card mx-auto max-w-md space-y-4 p-5" noValidate>
      <div>
        <label htmlFor="duel-word" className="block font-semibold">La tua parola segreta</label>
        <input
          id="duel-word" value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false}
          maxLength={7} aria-describedby="duel-help duel-err" aria-invalid={!!error}
          className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-lg uppercase tracking-widest"
        />
        <p id="duel-help" className="mt-1 text-sm text-[var(--muted)]">Da 4 a 7 lettere. Gli accenti vengono ignorati.</p>
      </div>
      <div>
        <label htmlFor="duel-from" className="block font-semibold">Il tuo nome (facoltativo)</label>
        <input
          id="duel-from" value={from} onChange={(e) => setFrom(e.target.value)} maxLength={20} autoComplete="nickname"
          className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2"
        />
      </div>
      <p id="duel-err" role="alert" className="min-h-5 text-sm font-semibold text-[#b42318] dark:text-[#ff8a80]">{error}</p>
      <button type="submit" disabled={busy} className="w-full rounded-xl bg-[var(--brand)] px-4 py-2.5 font-semibold text-white disabled:opacity-60">
        {busy ? "Verifica…" : "Crea il link di sfida"}
      </button>
      {link ? (
        <div className="space-y-2" aria-live="polite">
          <label htmlFor="duel-link" className="block text-sm font-semibold">Il tuo link</label>
          <input id="duel-link" readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm" />
          <button type="button" onClick={share} className="w-full rounded-xl bg-[var(--ink)] px-4 py-2 font-semibold text-[var(--surface)]">
            Condividi la sfida
          </button>
        </div>
      ) : null}
    </form>
  );
}
