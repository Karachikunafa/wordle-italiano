#!/usr/bin/env node
// Figures for the blog article "algoritmo-e-teoria-informazione" (and examples in
// the strategy articles). Computed on our own word lists:
//   data/answers-it.json (solutions) and data/valid-it.json (accepted guesses).
// Run from the project root: node scripts/blog/entropy.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const answers = JSON.parse(fs.readFileSync(path.join(ROOT, "data/answers-it.json"), "utf8"));
const valid = JSON.parse(fs.readFileSync(path.join(ROOT, "data/valid-it.json"), "utf8"));

// Same two-pass feedback used by the game: c = verde, p = gialla, a = grigia.
function evaluate(guess, answer) {
  const r = Array(guess.length).fill("a");
  const left = {};
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) r[i] = "c";
    else left[answer[i]] = (left[answer[i]] || 0) + 1;
  }
  for (let i = 0; i < guess.length; i++) {
    if (r[i] === "c") continue;
    if (left[guess[i]] > 0) { r[i] = "p"; left[guess[i]]--; }
  }
  return r.join("");
}

// Groups the candidates by the colour pattern a guess would produce.
function buckets(guess, candidates) {
  const m = new Map();
  for (const ans of candidates) {
    const p = evaluate(guess, ans);
    m.set(p, (m.get(p) || 0) + 1);
  }
  return m;
}

// Entropy (expected information, in bits) and expected number of candidates left.
function stats(guess, candidates) {
  const m = buckets(guess, candidates);
  const n = candidates.length;
  let H = 0, expLeft = 0, maxBucket = 0;
  for (const k of m.values()) {
    const p = k / n;
    H -= p * Math.log2(p);
    expLeft += p * k;
    maxBucket = Math.max(maxBucket, k);
  }
  return { guess, bits: +H.toFixed(2), patterns: m.size, expectedLeft: +expLeft.toFixed(1), worstCase: maxBucket };
}

const fmt = (s) => `${s.guess.toUpperCase()}: ${s.bits} bit, ${s.patterns} schemi di colori diversi, in media restano ${s.expectedLeft} candidate, nel caso peggiore ${s.worstCase}`;

console.log("== Dimensioni ==");
console.log(`Soluzioni: ${answers.length} — log2 = ${Math.log2(answers.length).toFixed(2)} bit`);
console.log(`Parole accettate: ${valid.length}`);
console.log(`Schemi di colori possibili: 3^5 = ${3 ** 5}`);

// How many of the 243 patterns can actually occur (pattern with 4 greens + 1 yellow is impossible).
const allPatterns = new Set();
for (const g of valid) for (const a of answers) allPatterns.add(evaluate(g, a));
console.log(`Schemi effettivamente osservati (tutte le parole accettate × tutte le soluzioni): ${allPatterns.size}`);
const every = [];
for (let i = 0; i < 3 ** 5; i++) {
  let x = i, p = "";
  for (let j = 0; j < 5; j++) { p += "cpa"[x % 3]; x = Math.floor(x / 3); }
  every.push(p);
}
console.log(`Schemi mai osservati: ${every.filter((p) => !allPatterns.has(p)).join(", ")}`);

console.log("\n== Parole di apertura (sulle soluzioni) ==");
const openers = ["atrio", "irato", "aorte", "reato", "sarto", "carie", "carte", "parto", "serio", "orale", "audio", "aiuto", "gioia", "zuppa", "mamma"];
for (const w of openers) {
  if (!valid.includes(w)) { console.log(`${w.toUpperCase()}: non accettata`); continue; }
  console.log(fmt(stats(w, answers)));
}

console.log("\n== Le 10 parole accettate con più informazione attesa al primo tentativo ==");
const ranked = valid.map((w) => stats(w, answers)).sort((x, y) => y.bits - x.bits);
ranked.slice(0, 10).forEach((s, i) => console.log(`${i + 1}. ${fmt(s)}`));
console.log(`Ultime 3: ${ranked.slice(-3).map(fmt).join(" | ")}`);

console.log("\n== Esempio: SARTO, poi PULCE, con soluzione CORTE ==");
{
  const answer = "corte";
  let cands = answers;
  for (const g of ["sarto", "pulce"]) {
    const pat = evaluate(g, answer);
    cands = cands.filter((a) => evaluate(g, a) === pat);
    console.log(`${g.toUpperCase()} → ${pat} → restano ${cands.length}: ${cands.length <= 12 ? cands.join(", ").toUpperCase() : "(troppe da elencare)"}`);
  }
}

console.log("\n== Esempio: AORTE con soluzione CORTE ==");
{
  const pat = evaluate("aorte", "corte");
  const left = answers.filter((a) => evaluate("aorte", a) === pat);
  console.log(`AORTE → ${pat} → restano ${left.length}: ${left.join(", ").toUpperCase()}`);
}

console.log("\n== Famiglie di soluzioni con quattro lettere in comune (schema _XXXX) ==");
for (const tail of ["arte", "orte", "asso", "atto", "ento", "ella"]) {
  const fam = answers.filter((a) => a.slice(1) === tail);
  console.log(`_${tail.toUpperCase()}: ${fam.length} soluzioni (${fam.join(", ").toUpperCase()})`);
}

console.log("\n== Tentativo di 'sacrificio' per la famiglia _ORTE ==");
{
  const fam = answers.filter((a) => a.slice(1) === "orte");
  const best = valid
    .map((g) => ({ g, s: stats(g, fam) }))
    .sort((x, y) => y.s.patterns - x.s.patterns || x.s.worstCase - y.s.worstCase)
    .slice(0, 5);
  best.forEach(({ s }) => console.log(fmt(s)));
  console.log(`Per confronto: ${fmt(stats("corte", fam))}`);
}
