"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Board, FLIP_STAGGER } from "./Board";
import { Keyboard } from "./Keyboard";
import dynamic from "next/dynamic";

// The end-of-game modal (stats, share, leaderboard) loads only when a game ends.
const EndModal = dynamic(() => import("./EndModal").then((m) => m.EndModal), { ssr: false });
import { useApp } from "@/components/providers/AppProviders";
import {
  describeRow, evaluateGuess, hardModeViolation, keyStates, normalizeKey, shareText, type LetterState,
} from "@/lib/game/core";
import { decodeText, encodeText } from "@/lib/game/codec";
import { decodeDuel, fetchPuzzle, loadPractice, loadValid, type Definition } from "@/lib/client/puzzle";
import { load, loadRaw, recordDailyResult, save } from "@/lib/client/storage";
import { loadLeaderboard, recordLeaderboard } from "@/lib/client/leaderboard";
import { confetti, playFeedback } from "@/lib/client/feedback";
import { SITE } from "@/config/site";

export type GameMode = "daily" | "archive" | "practice" | "duel";
type Status = "loading" | "playing" | "won" | "lost" | "error";

type Saved = {
  guesses: string[];
  status: Status;
  hard: boolean;
  hintPos: number | null;
  startedAt: number | null;
  endedAt: number | null;
  /** practice only: the answer, obfuscated */
  a?: string;
};

type Puzzle = {
  word: string;
  display: string;
  definition: Definition | null;
  number: number | null;
  date: string | null;
  storageKey: string;
  duelFrom?: string;
};

const MAX = 6;

export function Game({
  mode,
  length: lengthProp = 5,
  archiveNumber,
  duelCode,
}: {
  mode: GameMode;
  length?: number;
  archiveNumber?: number;
  duelCode?: string;
}) {
  const { settings, toast, openModal, setHardLocked } = useApp();
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [hard, setHard] = useState(false);
  const [hintPos, setHintPos] = useState<number | null>(null);
  const [revealingRow, setRevealingRow] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [shakeRow, setShakeRow] = useState<number | null>(null);
  const [bounceRow, setBounceRow] = useState<number | null>(null);
  const [endOpen, setEndOpen] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [nonce, setNonce] = useState(0); // practice: new word
  const startedAt = useRef<number | null>(null);
  const endedAt = useRef<number | null>(null);
  const busy = useRef(false);

  const length = puzzle?.word.length ?? lengthProp;
  const answer = puzzle?.word ?? "";

  const evaluations = useMemo<LetterState[][]>(
    () => (answer ? guesses.map((g) => evaluateGuess(g, answer)) : []),
    [guesses, answer],
  );
  const keys = useMemo(() => keyStates(guesses.slice(0, revealed), evaluations.slice(0, revealed)), [guesses, evaluations, revealed]);

  // ------------------------------------------------------------ load puzzle
  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setGuesses([]);
    setCurrent("");
    setRevealed(0);
    setEndOpen(false);
    setHintPos(null);
    startedAt.current = null;
    endedAt.current = null;

    async function resolve(): Promise<Puzzle> {
      if (mode === "daily" || mode === "archive") {
        const p = await fetchPuzzle(mode === "archive" ? archiveNumber : undefined);
        return {
          word: p.word, display: p.display, definition: p.definition, number: p.number, date: p.date,
          storageKey: `game:${mode}:${p.number}`,
        };
      }
      if (mode === "duel") {
        const d = duelCode ? decodeDuel(duelCode) : null;
        if (!d) throw new Error("duel");
        return { word: d.word, display: d.word, definition: null, number: null, date: null, storageKey: `game:duel:${duelCode}`, duelFrom: d.from };
      }
      // practice
      const key = `game:practice:${lengthProp}`;
      const saved = loadRaw<Saved>(key);
      if (saved?.a && saved.status === "playing" && nonce === 0) {
        const w = decodeText(saved.a, "pratica") ?? "";
        if (w.length === lengthProp) return { word: w, display: w, definition: null, number: null, date: null, storageKey: key };
      }
      const list = await loadPractice(lengthProp);
      const w = list[Math.floor(Math.random() * list.length)];
      save(key, { guesses: [], status: "playing", hard: false, hintPos: null, startedAt: null, endedAt: null, a: encodeText(w, "pratica") } satisfies Saved);
      return { word: w, display: w, definition: null, number: null, date: null, storageKey: key };
    }

    resolve()
      .then((p) => {
        if (cancelled) return;
        const saved = loadRaw<Saved>(p.storageKey);
        const g = saved?.guesses?.filter((x) => x.length === p.word.length).slice(0, MAX) ?? [];
        setPuzzle(p);
        setGuesses(g);
        setRevealed(g.length);
        setHard(g.length ? !!saved?.hard : load("settings", settings).hard);
        setHintPos(saved?.hintPos ?? null);
        startedAt.current = saved?.startedAt ?? null;
        endedAt.current = saved?.endedAt ?? null;
        const won = g.includes(p.word);
        const st: Status = won ? "won" : g.length >= MAX ? "lost" : "playing";
        setStatus(st);
        if (st !== "playing") setEndOpen(true);
        void loadValid(p.word.length); // warm the dictionary
        if (mode === "daily" && !localStorage.getItem("paroli:tutorial")) {
          localStorage.setItem("paroli:tutorial", "1");
          openModal("help");
        }
      })
      .catch((e: Error) => {
        if (cancelled) return;
        setStatus("error");
        setAnnounce(e.message === "duel" ? "Link di sfida non valido." : "Impossibile caricare la parola.");
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, lengthProp, archiveNumber, duelCode, nonce]);

  // Hard mode follows the setting until the first guess, then it is locked.
  useEffect(() => {
    if (status === "playing" && guesses.length === 0) setHard(settings.hard);
  }, [settings.hard, status, guesses.length]);
  useEffect(() => {
    setHardLocked(status === "playing" && guesses.length > 0);
    return () => setHardLocked(false);
  }, [status, guesses.length, setHardLocked]);

  const persist = useCallback(
    (g: string[], st: Status) => {
      if (!puzzle) return;
      const prev = loadRaw<Saved>(puzzle.storageKey);
      save(puzzle.storageKey, {
        guesses: g, status: st, hard, hintPos, startedAt: startedAt.current, endedAt: endedAt.current, a: prev?.a,
      } satisfies Saved);
    },
    [puzzle, hard, hintPos],
  );

  const fb = useCallback(
    (k: Parameters<typeof playFeedback>[0]) => playFeedback(k, { sound: settings.sound, vibration: settings.vibration }),
    [settings.sound, settings.vibration],
  );

  const reject = useCallback(
    (msg: string) => {
      setShakeRow(guesses.length);
      toast(msg);
      setAnnounce(msg);
      fb("invalid");
      window.setTimeout(() => setShakeRow(null), 550);
    },
    [guesses.length, toast, fb],
  );

  const finish = useCallback(
    (g: string[], won: boolean) => {
      if (!puzzle) return;
      endedAt.current = Date.now();
      const st: Status = won ? "won" : "lost";
      setStatus(st);
      persist(g, st);
      const attempts = won ? g.length : null;
      if (mode === "daily" && puzzle.number) {
        recordDailyResult(puzzle.number, attempts);
        recordLeaderboard({
          number: puzzle.number, attempts, hard, ms: (endedAt.current ?? 0) - (startedAt.current ?? endedAt.current ?? 0),
        });
        const flag = `paroli:community:${puzzle.number}`;
        if (!localStorage.getItem(flag)) {
          localStorage.setItem(flag, "1");
          void fetch("/api/community", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ n: puzzle.number, attempts }),
            keepalive: true,
          }).catch(() => undefined);
        }
      }
      if (won) {
        setBounceRow(g.length - 1);
        fb("win");
        confetti();
        const msgs = ["Geniale!", "Magnifico!", "Splendido!", "Ottimo!", "Bene!", "Per un soffio!"];
        toast(msgs[g.length - 1] ?? "Bravo!");
        window.setTimeout(() => setBounceRow(null), 1500);
        window.setTimeout(() => setEndOpen(true), 1700);
      } else {
        fb("lose");
        toast(puzzle.display.toUpperCase(), 3000);
        window.setTimeout(() => setEndOpen(true), 1500);
      }
    },
    [puzzle, persist, mode, hard, fb, toast],
  );

  const submit = useCallback(async () => {
    if (!puzzle || status !== "playing" || busy.current || revealingRow !== null) return;
    const guess = current;
    if (guess.length < length) return reject("Lettere insufficienti");
    busy.current = true;
    try {
      const valid = await loadValid(length).catch(() => null);
      if (valid && !valid.has(guess) && guess !== answer) return reject("Parola non presente nell'elenco");
      if (hard) {
        const v = hardModeViolation(guess, guesses, evaluations);
        if (v) return reject(v);
      }
      if (startedAt.current === null) startedAt.current = Date.now();
      const g = [...guesses, guess];
      const row = g.length - 1;
      setGuesses(g);
      setCurrent("");
      setRevealingRow(row);
      persist(g, "playing");
      const ev = evaluateGuess(guess, answer);
      const won = guess === answer;
      window.setTimeout(() => {
        setRevealingRow(null);
        setRevealed(g.length);
        setAnnounce(`Tentativo ${g.length}: ${describeRow(guess, ev)}.${won ? " Hai indovinato!" : ""}`);
        if (won || g.length >= MAX) finish(g, won);
      }, length * FLIP_STAGGER + 300);
    } finally {
      busy.current = false;
    }
  }, [puzzle, status, revealingRow, current, length, reject, answer, hard, guesses, evaluations, persist, finish]);

  const onKey = useCallback(
    (key: string) => {
      if (status !== "playing" || revealingRow !== null) return;
      if (key === "Enter") return void submit();
      if (key === "Backspace") return setCurrent((c) => c.slice(0, -1));
      const k = normalizeKey(key);
      if (!k) return;
      setCurrent((c) => {
        if (c.length >= length) return c;
        fb("key");
        return c + k;
      });
    },
    [status, revealingRow, submit, length, fb],
  );

  // Physical keyboard
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector("dialog[open]")) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.key === "Enter") {
        // let Enter activate focused buttons outside the board
        if (t && t.tagName === "BUTTON" && !t.classList.contains("key")) return;
        e.preventDefault();
        onKey("Enter");
      } else if (e.key === "Backspace") {
        e.preventDefault();
        onKey("Backspace");
      } else if (e.key.length === 1) onKey(e.key);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onKey]);

  // ------------------------------------------------------------ hint (practice)
  const takeHint = () => {
    if (mode !== "practice" || hintPos !== null || status !== "playing" || !answer) return;
    const greens = new Set<number>();
    evaluations.forEach((ev) => ev.forEach((s, i) => s === "correct" && greens.add(i)));
    const free = Array.from({ length }, (_, i) => i).filter((i) => !greens.has(i));
    if (!free.length) return toast("Hai già trovato tutte le posizioni!");
    const pos = free[Math.floor(Math.random() * free.length)];
    setHintPos(pos);
    const prev = loadRaw<Saved>(puzzle!.storageKey);
    if (prev) save(puzzle!.storageKey, { ...prev, hintPos: pos });
    setAnnounce(`Suggerimento: la lettera numero ${pos + 1} è ${answer[pos].toUpperCase()}`);
  };

  // ------------------------------------------------------------ share
  const label = mode === "daily" || mode === "archive" ? `#${puzzle?.number ?? ""}` : mode === "duel" ? "Duello" : `Pratica ${length} lettere`;
  const shareUrl = mode === "duel" && duelCode ? `${SITE.url}/duello?s=${duelCode}` : SITE.url;
  const share = async () => {
    if (status !== "won" && status !== "lost") return;
    const text = shareText({
      brand: SITE.name, label, won: status === "won", attempts: guesses.length, maxAttempts: MAX, hard,
      evaluations, colorblind: settings.highContrast, url: shareUrl,
    });
    const mobile = window.matchMedia("(pointer: coarse)").matches;
    if (mobile && navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast("Risultato copiato negli appunti");
    } catch {
      toast("Impossibile copiare: seleziona e copia il testo");
    }
  };

  const noKbd = !settings.keyboard;

  return (
    <div className={`game ${noKbd ? "no-kbd" : ""}`} style={{ "--cols": length } as React.CSSProperties}>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      {mode === "duel" && puzzle?.duelFrom ? (
        <p className="mb-2 text-center text-sm text-[var(--muted)]">
          Sfida di <strong className="text-[var(--ink)]">{puzzle.duelFrom}</strong>: indovina la sua parola di {length} lettere.
        </p>
      ) : null}

      {status === "error" ? (
        <div className="card mx-auto my-8 max-w-md p-6 text-center" role="alert">
          <p className="font-semibold">{announce || "Qualcosa è andato storto."}</p>
          <button type="button" onClick={() => setNonce((n) => n + 1)} className="mt-4 rounded-xl bg-[var(--brand)] px-4 py-2 font-semibold text-white">
            Riprova
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <Board
            length={length}
            guesses={guesses}
            evaluations={evaluations}
            current={current}
            revealingRow={revealingRow}
            shakeRow={shakeRow}
            bounceRow={bounceRow}
          />
          <div className="flex min-h-7 flex-wrap items-center justify-center gap-2 text-sm">
            {status === "loading" ? <span className="text-[var(--muted)]">Caricamento della parola…</span> : null}
            {hard && status === "playing" ? (
              <span className="rounded-full bg-[var(--line)] px-2.5 py-0.5 text-xs font-semibold">Modalità difficile</span>
            ) : null}
            {mode === "practice" && status === "playing" ? (
              hintPos === null ? (
                <button type="button" onClick={takeHint} className="rounded-full border border-[var(--line)] px-3 py-0.5 font-semibold hover:bg-[var(--line)]">
                  💡 Suggerimento (1)
                </button>
              ) : (
                <span className="rounded-full bg-[var(--line)] px-3 py-0.5">
                  💡 La {hintPos + 1}ª lettera è <strong>{answer[hintPos]?.toUpperCase()}</strong>
                </span>
              )
            ) : null}
            {(status === "won" || status === "lost") && !endOpen ? (
              <button type="button" onClick={() => setEndOpen(true)} className="rounded-full bg-[var(--brand)] px-4 py-1 font-semibold text-white">
                Vedi risultato
              </button>
            ) : null}
          </div>
          {settings.keyboard ? <Keyboard states={keys} onKey={onKey} /> : (
            <p className="text-sm text-[var(--muted)]">Tastiera su schermo nascosta: usa la tastiera fisica.</p>
          )}
        </div>
      )}

      {puzzle && (endOpen || status !== "playing") ? (
        <EndModal
          open={endOpen}
          onClose={() => setEndOpen(false)}
          mode={mode}
          won={status === "won"}
          attempts={guesses.length}
          display={puzzle.display}
          word={puzzle.word}
          definition={puzzle.definition}
          number={puzzle.number}
          evaluations={evaluations}
          onShare={share}
          onNewGame={() => {
            setEndOpen(false);
            setNonce((n) => n + 1);
          }}
          activePlayer={loadLeaderboard().active}
          result={
            mode === "daily" && puzzle.number && (status === "won" || status === "lost")
              ? {
                  number: puzzle.number,
                  attempts: status === "won" ? guesses.length : null,
                  hard,
                  ms: (endedAt.current ?? 0) - (startedAt.current ?? endedAt.current ?? 0),
                }
              : null
          }
        />
      ) : null}
    </div>
  );
}

