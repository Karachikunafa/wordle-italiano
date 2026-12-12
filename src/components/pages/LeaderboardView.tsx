"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  type LeaderboardData,
  cleanNick,
  exportLeaderboard,
  formatDuration,
  importLeaderboard,
  loadLeaderboard,
  points,
  removePlayer,
  resetLeaderboard,
  setActivePlayer,
  standings,
} from "@/lib/client/leaderboard";
import { useApp } from "@/components/providers/AppProviders";
import { formatItalianDate, dateForPuzzleNumber } from "@/lib/game/date";

/** Device-local leaderboard: everything lives in this browser's localStorage. */
export function LeaderboardView() {
  const { toast } = useApp();
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [nick, setNick] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => setData(loadLeaderboard()), []);
  if (!data) return <p className="mt-6 text-[var(--muted)]">Caricamento della classifica…</p>;

  const rows = standings(data);
  const recent = [...data.entries].sort((a, b) => b.number - a.number || (a.attempts ?? 9) - (b.attempts ?? 9)).slice(0, 30);

  function addPlayer(e: React.FormEvent) {
    e.preventDefault();
    const n = cleanNick(nick);
    if (!n) return;
    setData(setActivePlayer(n));
    setNick("");
    toast(`Ora gioca ${n}`);
  }

  function doExport() {
    const blob = new Blob([exportLeaderboard()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "classifica-paroli.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function doImport(file: File | undefined) {
    if (!file) return;
    try {
      setData(importLeaderboard(await file.text()));
      toast("Classifica importata");
    } catch {
      toast("File non valido");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="mt-6 space-y-10">
      <section aria-labelledby="players-h" className="card p-5">
        <h2 id="players-h" className="text-[length:var(--step-1)] font-bold">Giocatori su questo dispositivo</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Il giocatore attivo riceve i risultati delle prossime partite del giorno.
        </p>
        {data.players.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {data.players.map((p) => (
              <li key={p} className="flex items-center gap-1 rounded-full border border-[var(--line)] pl-3">
                <button
                  type="button"
                  onClick={() => setData(setActivePlayer(p))}
                  aria-pressed={data.active === p}
                  className={`py-1 text-sm font-semibold ${data.active === p ? "text-[var(--brand)]" : ""}`}
                >
                  {data.active === p ? "● " : ""}
                  {p}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Eliminare ${p} e tutti i suoi risultati?`)) setData(removePlayer(p));
                  }}
                  className="rounded-full px-2 py-1 text-[var(--muted)]"
                  aria-label={`Elimina ${p}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <form onSubmit={addPlayer} className="mt-4 flex gap-2">
          <label htmlFor="new-nick" className="sr-only">Nuovo giocatore</label>
          <input
            id="new-nick"
            value={nick}
            onChange={(e) => setNick(e.target.value)}
            maxLength={20}
            placeholder="Nome o soprannome"
            autoComplete="nickname"
            className="min-w-0 flex-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2"
          />
          <button type="submit" className="rounded-lg bg-[var(--brand)] px-4 py-2 font-semibold text-white">Aggiungi</button>
        </form>
      </section>

      <section aria-labelledby="stand-h">
        <h2 id="stand-h" className="text-[length:var(--step-2)] font-bold">Classifica generale</h2>
        {rows.length === 0 ? (
          <p className="mt-2">
            Nessun risultato ancora. Aggiungi un giocatore e <Link href="/" className="underline">gioca la parola di oggi</Link>.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
              <caption className="sr-only">Classifica dei giocatori su questo dispositivo</caption>
              <thead>
                <tr className="border-b border-[var(--line)]">
                  <th scope="col" className="py-2 pr-2">#</th>
                  <th scope="col" className="py-2 pr-2">Giocatore</th>
                  <th scope="col" className="py-2 pr-2 text-right">Punti</th>
                  <th scope="col" className="py-2 pr-2 text-right">Partite</th>
                  <th scope="col" className="py-2 pr-2 text-right">Vittorie</th>
                  <th scope="col" className="py-2 pr-2 text-right">Media tentativi</th>
                  <th scope="col" className="py-2 pr-2 text-right">Serie migliore</th>
                  <th scope="col" className="py-2 text-right">Più veloce</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.nick} className="border-b border-[var(--line)]">
                    <td className="py-2 pr-2 font-bold">{i + 1}</td>
                    <th scope="row" className="py-2 pr-2 font-semibold">{r.nick}</th>
                    <td className="py-2 pr-2 text-right font-bold">{r.points}</td>
                    <td className="py-2 pr-2 text-right">{r.games}</td>
                    <td className="py-2 pr-2 text-right">{r.wins}</td>
                    <td className="py-2 pr-2 text-right">{r.avgAttempts?.toLocaleString("it-IT") ?? "–"}</td>
                    <td className="py-2 pr-2 text-right">{r.bestStreak}</td>
                    <td className="py-2 text-right">{r.bestTimeMs !== null ? formatDuration(r.bestTimeMs) : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-2 text-sm text-[var(--muted)]">
          Punti per partita: 6 se indovini al primo tentativo, 1 al sesto, 0 se non indovini; +1 in modalità difficile.
        </p>
      </section>

      {recent.length ? (
        <section aria-labelledby="recent-h">
          <h2 id="recent-h" className="text-[length:var(--step-2)] font-bold">Ultime partite</h2>
          <ul className="mt-3 divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">
            {recent.map((e) => (
              <li key={`${e.nick}-${e.number}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm">
                <span>
                  <strong>#{e.number}</strong> <span className="text-[var(--muted)]">{formatItalianDate(dateForPuzzleNumber(e.number))}</span>
                </span>
                <span className="font-semibold">{e.nick}</span>
                <span>
                  {e.attempts !== null ? `${e.attempts}/6` : "X/6"}
                  {e.hard ? "*" : ""} · {formatDuration(e.ms)} · {points(e)} pt
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="data-h" className="card p-5">
        <h2 id="data-h" className="text-[length:var(--step-1)] font-bold">I tuoi dati</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          La classifica resta solo in questo browser. Esportala per spostarla su un altro dispositivo.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={doExport} className="rounded-lg border border-[var(--line)] px-3 py-2 text-sm font-semibold">
            Esporta (JSON)
          </button>
          <label className="cursor-pointer rounded-lg border border-[var(--line)] px-3 py-2 text-sm font-semibold focus-within:outline-3 focus-within:outline-[var(--brand)]">
            Importa
            <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => doImport(e.target.files?.[0])} />
          </label>
          <button
            type="button"
            onClick={() => {
              if (confirm("Cancellare tutta la classifica di questo dispositivo? L'operazione non si può annullare.")) setData(resetLeaderboard());
            }}
            className="rounded-lg border border-[#b42318] px-3 py-2 text-sm font-semibold text-[#b42318] dark:border-[#ff8a80] dark:text-[#ff8a80]"
          >
            Azzera classifica
          </button>
        </div>
      </section>
    </div>
  );
}
