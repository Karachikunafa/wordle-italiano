"use client";
import { useEffect, useState } from "react";
import { EMPTY_STATS, loadStats, visibleStreak, type Stats } from "@/lib/client/storage";
import { todayPuzzleNumber, formatCountdown, msUntilRomeMidnight } from "@/lib/game/date";

export function StatsPanel({ highlightLast = true }: { highlightLast?: boolean }) {
  const [s, setS] = useState<Stats>(EMPTY_STATS);
  useEffect(() => setS(loadStats()), []);
  const today = todayPuzzleNumber();
  const winPct = s.played ? Math.round((s.wins / s.played) * 100) : 0;
  const max = Math.max(1, ...s.distribution);
  const highlight = highlightLast && s.lastPlayed === today ? s.lastResult : null;

  return (
    <div>
      <dl className="grid grid-cols-4 gap-2 text-center">
        {[
          ["Giocate", s.played],
          ["% vittorie", winPct],
          ["Serie attuale", visibleStreak(s, today)],
          ["Serie max", s.maxStreak],
        ].map(([label, value]) => (
          <div key={label as string}>
            <dd className="text-3xl font-bold tabular-nums">{value}</dd>
            <dt className="text-xs leading-tight text-[var(--muted)]">{label}</dt>
          </div>
        ))}
      </dl>
      <h3 className="mt-5 mb-2 text-sm font-bold uppercase tracking-wide">Distribuzione dei tentativi</h3>
      {s.played === 0 ? (
        <p className="text-sm text-[var(--muted)]">Gioca la parola del giorno per vedere le tue statistiche.</p>
      ) : (
        <ol className="space-y-1" aria-label="Partite vinte per numero di tentativi">
          {s.distribution.map((n, i) => (
            <li key={i} className="flex items-center gap-2 text-sm">
              <span className="w-3 tabular-nums">{i + 1}</span>
              <span
                className="flex h-6 min-w-7 items-center justify-end rounded px-2 font-semibold text-white tabular-nums"
                style={{
                  width: `${Math.max(7, (n / max) * 100)}%`,
                  background: highlight === i + 1 ? "var(--correct)" : "var(--absent)",
                }}
                aria-label={`${i + 1} tentativ${i ? "i" : "o"}: ${n} partite${highlight === i + 1 ? ", ultima partita" : ""}`}
              >
                {n}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function Countdown() {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setMs(msUntilRomeMidnight());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="text-center">
      <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Prossima parola tra</p>
      <p className="text-3xl font-bold tabular-nums" aria-live="off">
        {ms === null ? "--:--:--" : formatCountdown(ms)}
      </p>
      <p className="text-xs text-[var(--muted)]">a mezzanotte, ora italiana</p>
    </div>
  );
}

export type Community = {
  played: number;
  solvedPct: number;
  avgAttempts: number | null;
  distribution: number[];
};

export function CommunityStats({ number, refreshKey = 0 }: { number: number; refreshKey?: number }) {
  const [c, setC] = useState<Community | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let off = false;
    const t = window.setTimeout(() => {
      fetch(`/api/community?n=${number}`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((j: Community) => !off && setC(j))
        .catch(() => !off && setErr(true));
    }, 600);
    return () => {
      off = true;
      window.clearTimeout(t);
    };
  }, [number, refreshKey]);

  if (err) return <p className="text-sm text-[var(--muted)]">Statistiche della community non disponibili al momento.</p>;
  if (!c) return <p className="text-sm text-[var(--muted)]">Caricamento statistiche della community…</p>;
  if (!c.played) return <p className="text-sm text-[var(--muted)]">Ancora nessun dato per questa parola.</p>;
  const max = Math.max(1, ...c.distribution);
  return (
    <div>
      <p className="text-sm">
        <strong>{c.played.toLocaleString("it-IT")}</strong> partite · risolta dal{" "}
        <strong>{c.solvedPct.toLocaleString("it-IT")}%</strong>
        {c.avgAttempts ? (
          <>
            {" "}· media <strong>{c.avgAttempts.toLocaleString("it-IT")}</strong> tentativi
          </>
        ) : null}
      </p>
      <div className="mt-2 flex h-14 items-end gap-1" aria-hidden="true">
        {c.distribution.map((n, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-0.5">
            <div className="w-full rounded-t bg-[var(--brand)]" style={{ height: `${Math.max(4, (n / max) * 40)}px`, opacity: 0.85 }} />
            <span className="text-[10px] text-[var(--muted)]">{i + 1}</span>
          </div>
        ))}
      </div>
      <p className="mt-1 text-xs text-[var(--muted)]">Dati aggregati e anonimi: nessuna informazione personale.</p>
    </div>
  );
}
