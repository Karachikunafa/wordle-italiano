import { describe, expect, it } from "vitest";
import { evaluateGuess, hardModeViolation, keyStates, normalizeWord, shareText, type LetterState } from "@/lib/game/core";

const S = (s: string): LetterState[] => [...s].map((c) => (c === "c" ? "correct" : c === "p" ? "present" : "absent"));

describe("normalizeWord", () => {
  it("strips accents and non letters", () => {
    expect(normalizeWord("Città")).toBe("citta");
    expect(normalizeWord("PERCHÉ")).toBe("perche");
    expect(normalizeWord("l'àncora ")).toBe("lancora");
  });
});

describe("evaluateGuess – basics", () => {
  it("all correct", () => expect(evaluateGuess("gatto", "gatto")).toEqual(S("ccccc")));
  it("all absent", () => expect(evaluateGuess("bimbi", "gatto")).toEqual(S("aaaaa")));
  it("present letters", () => expect(evaluateGuess("carte", "parte")).toEqual(S("acccc")));
  it("is case and accent insensitive", () => expect(evaluateGuess("CITTA", "città")).toEqual(S("ccccc")));
  it("throws on length mismatch", () => expect(() => evaluateGuess("gatti", "gatto!x")).toThrow());
});

describe("evaluateGuess – repeated letters (two-pass)", () => {
  it("extra copy in guess becomes absent when answer has one", () => {
    // answer TORTA (T at 1st and 4th): guess TETTO -> T green, E grey, T grey (no T left), T green, O yellow
    expect(evaluateGuess("tetto", "torta")).toEqual(S("caacp"));
  });
  it("green consumes the letter before yellows", () => {
    // answer PALLA has two L, both matched green -> the leading L is grey
    expect(evaluateGuess("lalla", "palla")).toEqual(S("acccc"));
  });
  it("only as many yellows as remaining copies", () => {
    // answer CARNE has one A: only the first A of AMACA is yellow, the others are grey
    expect(evaluateGuess("amaca", "carne")).toEqual(S("paapa"));
  });
  it("classic example LLAMA vs ALLEA", () => {
    expect(evaluateGuess("llama", "allea")).toEqual(S("pcpac"));
  });
  it("greens use up the copies: a third S in the guess is grey", () => {
    // answer ROSSA has two S, both matched green at positions 3-4 -> the first S is absent
    expect(evaluateGuess("sasso", "rossa")).toEqual(S("apccp"));
  });
  it("triple letter guess against double answer", () => {
    // answer MAMMA has three M; guess MUMMO -> M c, U a, M c, M c, O a
    expect(evaluateGuess("mummo", "mamma")).toEqual(S("cacca"));
  });
  it("yellow then green of same letter", () => {
    // answer TETTO vs guess TUTTO: every T is green, U grey
    expect(evaluateGuess("tutto", "tetto")).toEqual(S("caccc"));
  });
});

describe("keyStates", () => {
  it("keeps the best known state", () => {
    const guesses = ["carte", "parte"];
    const evs = guesses.map((g) => evaluateGuess(g, "parte"));
    const k = keyStates(guesses, evs);
    expect(k.c).toBe("absent");
    expect(k.p).toBe("correct");
    expect(k.a).toBe("correct");
  });
});

describe("hard mode", () => {
  const guesses = ["carte"];
  const evs = [evaluateGuess("carte", "parte")];
  it("requires greens in place", () => {
    expect(hardModeViolation("sarto", guesses, evs)).toMatch(/5ª lettera deve essere E/);
  });
  it("accepts a compliant guess", () => {
    expect(hardModeViolation("parte", guesses, evs)).toBeNull();
  });
  it("requires yellows to be reused", () => {
    const g2 = ["sarti"];
    const e2 = [evaluateGuess("sarti", "rossa")]; // S present, A present, R present...
    expect(hardModeViolation("tonde", g2, e2)).not.toBeNull();
  });
  it("allows grey letters (they are not forbidden)", () => {
    const g3 = ["bimbo"];
    const e3 = [evaluateGuess("bimbo", "carte")];
    expect(hardModeViolation("bimbi", g3, e3)).toBeNull();
  });
});

describe("shareText", () => {
  it("formats brand, number, score, hard-mode asterisk and grid", () => {
    const text = shareText({
      brand: "Parolì", label: "#12", won: true, attempts: 2, maxAttempts: 6, hard: true,
      evaluations: [evaluateGuess("carte", "parte"), evaluateGuess("parte", "parte")], colorblind: false, url: "https://wordle-italiano.it",
    });
    expect(text).toBe("Parolì #12 2/6*\n\n⬜🟩🟩🟩🟩\n🟩🟩🟩🟩🟩\n\nhttps://wordle-italiano.it");
  });
  it("uses X for a loss and orange/blue in high-contrast", () => {
    const text = shareText({
      brand: "Parolì", label: "#3", won: false, attempts: 6, maxAttempts: 6, hard: false,
      evaluations: [evaluateGuess("carte", "parte")], colorblind: true, url: "u",
    });
    expect(text.startsWith("Parolì #3 X/6\n")).toBe(true);
    expect(text).toContain("⬜🟧🟧🟧🟧");
  });
});
