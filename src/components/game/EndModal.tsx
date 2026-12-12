"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { CommunityStats, Countdown, StatsPanel } from "./StatsPanel";
import { emojiGrid, type LetterState } from "@/lib/game/core";
import type { Definition } from "@/lib/client/puzzle";
import type { GameMode } from "./Game";
import { formatDuration, loadLeaderboard, recordLeaderboard, resultsFor, setActivePlayer, type LeaderboardEntry } from "@/lib/client/leaderboard";
import { useApp } from "@/components/providers/AppProviders";
import { Rich } from "@/components/ui/Rich";


type Result = { number: number; attempts: number | null; hard: boolean; ms: number };

export function EndModal({
  open, onClose, mode, won, attempts, display, word, definition, number, evaluations, onShare, onNewGame, activePlayer, result,
}: {
  open: boolean;
  onClose: () => void;
  mode: GameMode;
  won: boolean;
  attempts: number;
  display: string;
  word: string;
  definition: Definition | null;
  number: number | null;
  evaluations: LetterState[][];
  onShare: () => void;
  onNewGame: () => void;
  activePlayer: string;
  result: Result | null;
}) {
  const { settings } = useApp();
  const title = won ? (attempts === 1 ? "Al primo colpo!" : "Hai indovinato!") : "Peccato, sarà per la prossima!";
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="space-y-5">
        <section aria-label="La parola" className="rounded-2xl bg-[var(--surface)] p-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
            {mode === "daily" || mode === "archive" ? `La parola #${number} era` : "La parola era"}
          </p>
          <p className="font-display text-4xl font-bold tracking-wide">{display.toUpperCase()}</p>
          {display !== word ? (
            <p className="mt-1 text-xs text-[var(--muted)]">
              Si scrive con l&apos;accento: nel gioco si digita {word.toUpperCase()}.
            </p>
          ) : null}
          {won ? (
            <p className="mt-1 text-sm">
              Risolta in <strong>{attempts}</strong> {attempts === 1 ? "tentativo" : "tentativi"} su 6.
            </p>
          ) : null}
        </section>

        {definition ? (
          <section aria-label="Definizione" className="space-y-1.5 text-[0.95rem]">
            {definition.categoria ? <p className="text-xs italic text-[var(--muted)]">{definition.categoria}</p> : null}
            <p>
              <Rich text={definition.definizione} />
            </p>
            <p className="border-l-2 border-[var(--brand)] pl-3 italic text-[var(--muted)]">«{definition.esempio}»</p>
            {definition.etimologia ? (
              <p className="text-sm">
                <span className="font-semibold">Etimologia:</span> <Rich text={definition.etimologia} />
              </p>
            ) : null}
          </section>
        ) : mode === "practice" || mode === "duel" ? (
          <p className="text-sm text-[var(--muted)]">
            Le definizioni complete sono disponibili per le parole del giorno: le trovi nell&apos;
            <Link href="/archivio" className="underline">archivio</Link>.
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onShare} className="flex-1 rounded-xl bg-[var(--brand)] px-4 py-3 font-semibold text-white">
            Condividi
          </button>
          {mode === "practice" ? (
            <button type="button" onClick={onNewGame} className="flex-1 rounded-xl border border-[var(--line)] px-4 py-3 font-semibold">
              Nuova parola
            </button>
          ) : null}
          {mode === "archive" && number ? (
            <Link href={`/parola/${number}`} className="flex-1 rounded-xl border border-[var(--line)] px-4 py-3 text-center font-semibold">
              Scheda della parola
            </Link>
          ) : null}
          {mode === "duel" ? (
            <Link href="/duello" className="flex-1 rounded-xl border border-[var(--line)] px-4 py-3 text-center font-semibold">
              Crea la tua sfida
            </Link>
          ) : null}
        </div>
        {mode === "daily" && number ? (
          // Word pages exist only for past days, so today's goes live after midnight.
          <p className="mt-3 text-center text-sm text-[var(--muted)]">
            Da domani la scheda completa della parola è su{" "}
            <span className="font-semibold text-[var(--ink)]">/parola/{number}</span>. Intanto leggi la{" "}
            {number > 1 ? (
              <Link href={`/parola/${number - 1}`} className="underline">parola di ieri</Link>
            ) : (
              <Link href="/archivio" className="underline">pagina dell&apos;archivio</Link>
            )}
            .
          </p>
        ) : null}
        <pre className="sr-only">{emojiGrid(evaluations, settings.highContrast)}</pre>

        {mode === "daily" ? (
          <>
            <Countdown />
            <section aria-labelledby="st-h">
              <h3 id="st-h" className="mb-2 font-bold">Le tue statistiche</h3>
              <StatsPanel />
            </section>
          </>
        ) : null}

        {(mode === "daily" || mode === "archive") && number ? (
          <section aria-labelledby="cm-h">
            <h3 id="cm-h" className="mb-1 font-bold">Statistiche della community</h3>
            <CommunityStats number={number} refreshKey={open ? 1 : 0} />
          </section>
        ) : null}

        {mode === "daily" && result ? <LocalBoard result={result} initialPlayer={activePlayer} /> : null}

        {mode !== "practice" ? (
          <p className="text-center text-sm">
            Vuoi giocare ancora? <Link href="/gioca-illimitato" className="font-semibold underline">Prova la modalità illimitata</Link>.
          </p>
        ) : null}
      </div>
    </Modal>
  );
}

/** Today's results among the people who play on this device. */
function LocalBoard({ result, initialPlayer }: { result: Result; initialPlayer: string }) {
  const [player, setPlayer] = useState(initialPlayer);
  const [nick, setNick] = useState("");
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  useEffect(() => setRows(resultsFor(loadLeaderboard(), result.number)), [result.number, player]);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const d = setActivePlayer(nick);
    if (!d.active) return;
    recordLeaderboard({ number: result.number, attempts: result.attempts, hard: result.hard, ms: result.ms });
    setPlayer(d.active);
  };

  return (
    <section aria-labelledby="lb-h" className="rounded-2xl border border-[var(--line)] p-4">
      <h3 id="lb-h" className="font-bold">Classifica di oggi su questo dispositivo</h3>
      {!player ? (
        <form onSubmit={save} className="mt-2 flex gap-2">
          <label htmlFor="nick" className="sr-only">Il tuo nickname</label>
          <input
            id="nick"
            value={nick}
            onChange={(e) => setNick(e.target.value)}
            maxLength={20}
            placeholder="Il tuo nickname"
            className="min-w-0 flex-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2"
            autoComplete="nickname"
          />
          <button type="submit" className="rounded-xl bg-[var(--ink)] px-4 py-2 font-semibold text-[var(--surface)]">
            Salva
          </button>
        </form>
      ) : null}
      {rows.length ? (
        <ol className="mt-2 space-y-1 text-sm">
          {rows.map((r, i) => (
            <li key={r.nick} className={`flex justify-between gap-2 rounded-lg px-2 py-1 ${r.nick === player ? "bg-[var(--surface)] font-semibold" : ""}`}>
              <span>
                {i + 1}. {r.nick}
              </span>
              <span className="tabular-nums text-[var(--muted)]">
                {r.attempts ? `${r.attempts}/6` : "X/6"}
                {r.hard ? "*" : ""} · {formatDuration(r.ms)}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
      <p className="mt-2 text-xs text-[var(--muted)]">
        Salvata solo nel tuo browser. <Link href="/classifica" className="underline">Apri la classifica completa</Link>
      </p>
    </section>
  );
}
