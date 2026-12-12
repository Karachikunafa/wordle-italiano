import { describe, expect, it } from "vitest";
import { permutation, scheduleIndex } from "@/lib/game/schedule";
import {
  dateForPuzzleNumber, dayIndex, formatCountdown, msUntilRomeMidnight, puzzleNumberForDate, romeDateString, todayPuzzleNumber,
} from "@/lib/game/date";
import { SITE } from "@/config/site";
import { decodeText, encodeText } from "@/lib/game/codec";

describe("Europe/Rome date", () => {
  it("uses Rome's calendar date, not UTC", () => {
    // 23:30 UTC on 12 Dec = 00:30 on 13 Dec in Rome (UTC+1 in winter)
    expect(romeDateString(new Date("2026-12-12T23:30:00Z"))).toBe("2026-12-13");
    expect(romeDateString(new Date("2026-12-12T22:59:59Z"))).toBe("2026-12-12");
    // Summer (UTC+2): 22:30 UTC on 1 Jul = 00:30 on 2 Jul in Rome
    expect(romeDateString(new Date("2026-07-01T22:30:00Z"))).toBe("2026-07-02");
  });

  it("gives the same puzzle number to everyone at the same instant", () => {
    const instant = new Date("2026-12-12T23:30:00Z");
    // the function does not depend on the machine timezone
    expect(todayPuzzleNumber(instant)).toBe(puzzleNumberForDate("2026-12-13"));
  });

  it("puzzle #1 is the launch date and numbers are consecutive", () => {
    expect(puzzleNumberForDate(SITE.launchDate)).toBe(1);
    expect(dateForPuzzleNumber(1)).toBe(SITE.launchDate);
    expect(puzzleNumberForDate(dateForPuzzleNumber(500))).toBe(500);
    expect(dayIndex("2026-03-30") - dayIndex("2026-03-29")).toBe(1); // across DST change
  });

  it("countdown reaches Rome midnight, also on DST nights", () => {
    expect(msUntilRomeMidnight(new Date("2026-12-12T22:00:00Z"))).toBe(60 * 60 * 1000);
    // 29 Mar 2026: DST starts in Rome; at 21:00 UTC it's 23:00 CEST -> 1h to midnight
    expect(msUntilRomeMidnight(new Date("2026-03-29T21:00:00Z"))).toBe(60 * 60 * 1000);
    // 25 Oct 2026: DST ends; at 22:00 UTC it's 23:00 CET -> 1h to midnight
    expect(msUntilRomeMidnight(new Date("2026-10-25T22:00:00Z"))).toBe(60 * 60 * 1000);
    expect(formatCountdown(3_723_000)).toBe("01:02:03");
  });
});

describe("daily word selection", () => {
  it("is deterministic for a given seed", () => {
    expect(scheduleIndex(42, 1709, "s")).toBe(scheduleIndex(42, 1709, "s"));
  });
  it("changes with the seed", () => {
    const a = Array.from({ length: 20 }, (_, i) => scheduleIndex(i + 1, 1709, "a"));
    const b = Array.from({ length: 20 }, (_, i) => scheduleIndex(i + 1, 1709, "b"));
    expect(a).not.toEqual(b);
  });
  it("never repeats a word inside one cycle", () => {
    const n = 300;
    const seen = new Set(Array.from({ length: n }, (_, i) => scheduleIndex(i + 1, n, "x")));
    expect(seen.size).toBe(n);
  });
  it("produces a valid permutation", () => {
    const p = permutation(100, "z");
    expect([...p].sort((x, y) => x - y)).toEqual(Array.from({ length: 100 }, (_, i) => i));
  });
  it("uses a new order in the next cycle", () => {
    const first = Array.from({ length: 10 }, (_, i) => scheduleIndex(i + 1, 10, "c"));
    const second = Array.from({ length: 10 }, (_, i) => scheduleIndex(i + 11, 10, "c"));
    expect(new Set(second).size).toBe(10);
    expect(second).not.toEqual(first);
  });
});

describe("codec", () => {
  it("round-trips words with a salt", () => {
    const code = encodeText("città", "12");
    expect(code).not.toContain("citt");
    expect(decodeText(code, "12")).toBe("città");
  });
});
