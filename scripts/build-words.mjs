#!/usr/bin/env node
// Builds every word list used by the game.
//
// Sources (both installed from npm, see package.json):
//  1. dictionary-it  – Hunspell Italian dictionary from the "Italian Writing Aids"
//     extension (Andrea Pescetti and contributors), GPL-3.0. Used to decide which
//     strings are valid Italian words: we expand its affix rules into surface forms.
//  2. an-array-of-italian-words – ~120k Italian word forms ordered by frequency
//     (hexapode), MIT. Used only to rank words by how common they are.
//
// Outputs:
//  data/answers-it.json      daily answers (server-only, never shipped to the client)
//  data/valid-it.json        accepted 5-letter guesses (normalised, no accents)
//  data/valid-it-{4,6,7}.json accepted guesses for the practice variants
//  data/practice-it.json     practice pools for 4/5/6/7 letters (5 excludes daily answers)
//  data/accents-it.json      normalised -> accented spelling, for display
//  public/data/*.json        client copies of valid/practice lists (fetched lazily)
//
// Run: npm run words
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { expandDictionary } from "./lib/hunspell.mjs";
import { OFFENSIVE, STOPWORDS, FOREIGN, EXTRA_ANSWERS, EXTRA_ANSWERS_2, EXTRA_ANSWERS_3, ACCENTED_ANSWERS, AUTO_CUTOFF_WORD } from "./lib/curation.mjs";

const require = createRequire(import.meta.url);
const corpus = require("an-array-of-italian-words");
const ROOT = process.cwd();
const DATA = path.join(ROOT, "data");
const PUBLIC = path.join(ROOT, "public", "data");
fs.mkdirSync(DATA, { recursive: true });
fs.mkdirSync(PUBLIC, { recursive: true });

const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const ITALIAN_ALPHABET = /^[a-z]+$/;
const NON_ITALIAN_LETTERS = /[jkwxy]/;
// dictionary-it lists Roman numerals ("xviii"): never accept them as words.
const ROMAN = /^m{0,4}(cm|cd|d?c{0,3})(xc|xl|l?x{0,3})(ix|iv|v?i{0,3})$/;
// Valid words we do not want as daily answers (verb forms, medical/unpleasant terms, proper-noun lookalikes).
const NOT_ANSWER = new Set(`utero corna bombe bomba porno morto morti avuto stati alcun aschi ambio coffe giuda rocco
urano smisi seppi muore vuole tieni becca balle gozzo laido monco oddio turpe turpi randa glifi glifo grafo stero
ovati cisti ernia ernie urina urine guano forca lagna lagne uggia mosce alani ibera etero duale duali`.split(/\s+/));

console.log("Expanding dictionary-it (this takes ~20s)…");
const { forms, lemmas } = expandDictionary({ minLen: 4, maxLen: 7 });

// Frequency rank (lower = more common).
const rank = new Map();
corpus.forEach((w, i) => { if (!rank.has(w)) rank.set(w, i); });

// ---- Valid guesses ---------------------------------------------------------
const valid = { 4: new Set(), 5: new Set(), 6: new Set(), 7: new Set() };
const accents = {};
for (const f of forms) {
  const n = norm(f);
  if (!ITALIAN_ALPHABET.test(n) || !valid[n.length] || ROMAN.test(n) || OFFENSIVE.has(n)) continue;
  valid[n.length].add(n);
}
// Accented display spelling only when the unaccented string is NOT a word itself
// ("citta" -> "città"), never for "passo" (noun) vs "passò" (verb form).
for (const f of forms) {
  const n = norm(f);
  if (n !== f && valid[n.length]?.has(n) && !forms.has(n) && !accents[n]) accents[n] = f;
}
// Corpus words that Hunspell accepts only through a different casing (rare) are ignored.

// ---- Daily answers ---------------------------------------------------------
const PLURAL_FLAGS = new Set(["O", "S", "Q", "R", "n"]);
const aff = fs.readFileSync(path.join(ROOT, "node_modules/dictionary-it/index.aff"), "utf8").split(/\r?\n/);
const pluralRules = {};
for (const l of aff) {
  const p = l.trim().split(/\s+/);
  if (p[0] === "SFX" && PLURAL_FLAGS.has(p[1]) && p.length >= 5) {
    (pluralRules[p[1]] ||= []).push({ strip: p[2] === "0" ? "" : p[2], add: p[3] === "0" ? "" : p[3], re: new RegExp(`${p[4]}$`) });
  }
}
const nounish = new Set();
for (const line of fs.readFileSync(path.join(ROOT, "node_modules/dictionary-it/index.dic"), "utf8").split(/\r?\n/)) {
  const [stem, fl = ""] = line.split("/");
  if (!stem || !ITALIAN_ALPHABET.test(stem)) continue;
  if (stem.length === 5) nounish.add(stem);
  for (const f of fl) for (const r of pluralRules[f] ?? []) {
    if (r.re.test(stem) && stem.endsWith(r.strip)) {
      const w = stem.slice(0, stem.length - r.strip.length) + r.add;
      if (w.length === 5) nounish.add(w);
    }
  }
}
const excludedAnswer = (w) => OFFENSIVE.has(w) || STOPWORDS.has(w) || FOREIGN.has(w) || NOT_ANSWER.has(w) || NON_ITALIAN_LETTERS.test(w);

const ranked = [...nounish].filter((w) => rank.has(w) && !NON_ITALIAN_LETTERS.test(w)).sort((a, b) => rank.get(a) - rank.get(b));
const cutoff = ranked.indexOf(AUTO_CUTOFF_WORD);
const auto = ranked.slice(0, cutoff + 1).filter((w) => !excludedAnswer(w));

const rejected = [];
const extra = [...EXTRA_ANSWERS, ...EXTRA_ANSWERS_2, ...EXTRA_ANSWERS_3].filter((w) => {
  if (w.length !== 5 || !valid[5].has(w)) { rejected.push(w); return false; }
  return !excludedAnswer(w);
});
const accented = ACCENTED_ANSWERS.filter((w) => {
  const n = norm(w);
  if (n.length !== 5 || !forms.has(w)) { rejected.push(w); return false; }
  accents[n] = w;
  return true;
}).map(norm);

const base = new Set([...auto, ...extra]);
// Plurals of answer nouns, when the plural itself is common in the corpus.
const plurals = [];
for (const w of base) {
  for (const p of [w.slice(0, 4) + "i", w.slice(0, 4) + "e", w.replace(/co$/, "chi").replace(/go$/, "ghi")]) {
    if (p.length === 5 && p !== w && nounish.has(p) && rank.has(p) && !excludedAnswer(p)) plurals.push(p);
  }
}
const answers = [...new Set([...base, ...plurals, ...accented])].sort();
if (rejected.length) console.warn(`Rejected (not generated by dictionary-it or wrong length): ${rejected.join(", ")}`);

// ---- Practice pools ------------------------------------------------------------
const answerSet = new Set(answers);
function practicePool(len, size) {
  return [...valid[len]]
    .filter((w) => rank.has(w) && !OFFENSIVE.has(w) && !STOPWORDS.has(w) && !FOREIGN.has(w) && !NOT_ANSWER.has(w) && !NON_ITALIAN_LETTERS.test(w))
    .filter((w) => len !== 5 || !answerSet.has(w))
    .sort((a, b) => rank.get(a) - rank.get(b))
    .slice(0, size)
    .sort();
}
const practice = { 4: practicePool(4, 900), 5: practicePool(5, 1500), 6: practicePool(6, 2000), 7: practicePool(7, 2000) };

// Every answer must be a valid guess.
for (const a of answers) valid[5].add(a);

// ---- Write -------------------------------------------------------------------
const sorted = (s) => [...s].sort();
const write = (file, obj) => fs.writeFileSync(file, JSON.stringify(obj) + "\n");
write(path.join(DATA, "answers-it.json"), answers);
write(path.join(DATA, "valid-it.json"), sorted(valid[5]));
for (const L of [4, 6, 7]) write(path.join(DATA, `valid-it-${L}.json`), sorted(valid[L]));
write(path.join(DATA, "practice-it.json"), practice);
const accentsUsed = Object.fromEntries(Object.entries(accents).filter(([n]) => answerSet.has(n) || n.length !== 5 || practice[5].includes(n)).sort());
write(path.join(DATA, "accents-it.json"), accentsUsed);
for (const L of [4, 5, 6, 7]) {
  write(path.join(PUBLIC, `valid-${L}.json`), sorted(valid[L]));
  write(path.join(PUBLIC, `practice-${L}.json`), practice[L]);
}

console.log(`answers: ${answers.length}`);
for (const L of [4, 5, 6, 7]) console.log(`valid ${L}: ${valid[L].size}, practice ${L}: ${practice[L].length}`);
