#!/usr/bin/env node
// Computes the original letter statistics published on the blog, directly from
// our own word lists (data/answers-it.json and data/valid-it.json).
// Output: data/stats/letter-stats.json  (+ a readable Markdown summary)
// Run: npm run stats
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const answers = JSON.parse(fs.readFileSync(path.join(ROOT, "data/answers-it.json"), "utf8"));
const valid = JSON.parse(fs.readFileSync(path.join(ROOT, "data/valid-it.json"), "utf8"));
const practice = JSON.parse(fs.readFileSync(path.join(ROOT, "data/practice-it.json"), "utf8"));
// Starting words are suggested only from common words (answers + practice pool).
const common = [...new Set([...answers, ...practice[5]])];
const VOWELS = new Set(["a", "e", "i", "o", "u"]);
const pct = (n, d) => Math.round((n / d) * 1000) / 10;

function analyse(list) {
  const total = list.length;
  const letterCount = {};
  const wordsWith = {};
  const byPos = [{}, {}, {}, {}, {}];
  let vowelLetters = 0;
  const vowelDist = [0, 0, 0, 0, 0, 0];
  let withDouble = 0;
  let withRepeat = 0;
  const doubles = {};
  for (const w of list) {
    let v = 0;
    for (let i = 0; i < w.length; i++) {
      const c = w[i];
      letterCount[c] = (letterCount[c] ?? 0) + 1;
      byPos[i][c] = (byPos[i][c] ?? 0) + 1;
      if (VOWELS.has(c)) { v++; vowelLetters++; }
      if (i > 0 && w[i - 1] === c) doubles[c + c] = (doubles[c + c] ?? 0) + 1;
    }
    for (const c of new Set(w)) wordsWith[c] = (wordsWith[c] ?? 0) + 1;
    vowelDist[v]++;
    if (/(.)\1/.test(w)) withDouble++;
    if (new Set(w).size < w.length) withRepeat++;
  }
  const letters = total * 5;
  const sortObj = (o, denom) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ k, n, pct: pct(n, denom) }));
  return {
    words: total,
    letters,
    letterFrequency: sortObj(letterCount, letters),
    wordsContaining: sortObj(wordsWith, total),
    byPosition: byPos.map((o) => sortObj(o, total).slice(0, 8)),
    firstLetters: sortObj(byPos[0], total).slice(0, 10),
    lastLetters: sortObj(byPos[4], total).slice(0, 10),
    vowelShareOfLetters: pct(vowelLetters, letters),
    avgVowelsPerWord: Math.round((vowelLetters / total) * 100) / 100,
    vowelDistribution: vowelDist.map((n, v) => ({ vowels: v, n, pct: pct(n, total) })),
    wordsWithDoubleLetter: { n: withDouble, pct: pct(withDouble, total) },
    wordsWithRepeatedLetter: { n: withRepeat, pct: pct(withRepeat, total) },
    commonDoubles: sortObj(doubles, total).slice(0, 10),
  };
}

const A = analyse(answers);
const V = analyse(valid);

// Starting-word score: sum over distinct letters of "% of answers containing the letter".
const share = Object.fromEntries(A.wordsContaining.map((x) => [x.k, x.n / A.words]));
const scoreWord = (w) => [...new Set(w)].reduce((s, c) => s + (share[c] ?? 0), 0);
const distinct = common.filter((w) => new Set(w).size === 5 && !/[jkwxy]/.test(w));
const bestStarters = distinct
  .map((w) => ({ w, score: Math.round(scoreWord(w) * 1000) / 1000 }))
  .sort((a, b) => b.score - a.score)
  .slice(0, 20);

// Expected greens: sum over positions of P(answer has that letter in that position).
const posShare = A.byPosition.map(() => ({}));
for (const w of answers) for (let i = 0; i < 5; i++) posShare[i][w[i]] = (posShare[i][w[i]] ?? 0) + 1 / answers.length;
const greenScore = (w) => [...w].reduce((s, c, i) => s + (posShare[i][c] ?? 0), 0);
const bestPositional = distinct
  .map((w) => ({ w, expectedGreens: Math.round(greenScore(w) * 1000) / 1000, score: Math.round(scoreWord(w) * 1000) / 1000 }))
  .sort((a, b) => b.expectedGreens + b.score - (a.expectedGreens + a.score))
  .slice(0, 20);

// Best complementary second word for the top starter (no shared letters).
function bestSecond(first) {
  const used = new Set(first);
  return distinct
    .filter((w) => [...w].every((c) => !used.has(c)))
    .map((w) => ({ w, score: Math.round(scoreWord(w) * 1000) / 1000 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}
const pairs = bestStarters.slice(0, 5).map(({ w }) => ({ first: w, second: bestSecond(w) }));

// Vowel-rich words.
const vowelsIn = (w) => [...w].filter((c) => VOWELS.has(c)).length;
const fourVowelsValid = valid.filter((w) => vowelsIn(w) >= 4);
const fourVowelsAnswers = answers.filter((w) => vowelsIn(w) >= 4);
const allFiveVowelsDistinct = valid.filter((w) => new Set([...w].filter((c) => VOWELS.has(c))).size >= 4);

const out = {
  generatedAt: new Date().toISOString().slice(0, 10),
  methodology:
    "Statistiche calcolate automaticamente con scripts/compute-stats.mjs sugli elenchi del sito: le parole soluzione (data/answers-it.json) e le parole accettate di 5 lettere (data/valid-it.json, forme flesse generate dal dizionario Hunspell dictionary-it, GPL-3.0). Accenti rimossi, alfabeto a-z. Le percentuali sono arrotondate a un decimale.",
  answers: A,
  valid: V,
  bestStarters,
  bestPositional,
  pairs,
  vowelRich: {
    answersWith4PlusVowels: fourVowelsAnswers,
    validWith4PlusVowelsCount: fourVowelsValid.length,
    validWith4PlusVowelsSample: fourVowelsValid.slice(0, 60),
    validWith4DistinctVowels: allFiveVowelsDistinct,
  },
};
fs.mkdirSync(path.join(ROOT, "data/stats"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "data/stats/letter-stats.json"), JSON.stringify(out, null, 2) + "\n");

// Human-readable summary (used as a brief for writers and kept in the repo).
const row = (arr, n = 10) => arr.slice(0, n).map((x) => `${x.k.toUpperCase()} ${x.pct}%`).join(", ");
const md = `# Statistiche lettere (generate il ${out.generatedAt})

${out.methodology}

## Parole soluzione (${A.words} parole, ${A.letters} lettere)
- Frequenza lettere (sul totale delle lettere): ${row(A.letterFrequency, 21)}
- Parole che contengono la lettera: ${row(A.wordsContaining, 21)}
- Prime lettere più comuni: ${row(A.firstLetters)}
- Ultime lettere più comuni: ${row(A.lastLetters)}
${A.byPosition.map((p, i) => `- Posizione ${i + 1}: ${row(p, 8)}`).join("\n")}
- Vocali sul totale delle lettere: ${A.vowelShareOfLetters}% — media vocali per parola: ${A.avgVowelsPerWord}
- Distribuzione vocali per parola: ${A.vowelDistribution.map((x) => `${x.vowels}: ${x.n} (${x.pct}%)`).join(", ")}
- Parole con una doppia (due lettere uguali consecutive): ${A.wordsWithDoubleLetter.n} (${A.wordsWithDoubleLetter.pct}%)
- Parole con almeno una lettera ripetuta: ${A.wordsWithRepeatedLetter.n} (${A.wordsWithRepeatedLetter.pct}%)
- Doppie più comuni: ${A.commonDoubles.map((x) => `${x.k.toUpperCase()} ${x.n}`).join(", ")}

## Parole accettate (${V.words} parole)
- Frequenza lettere: ${row(V.letterFrequency, 21)}
- Prime lettere: ${row(V.firstLetters)}
- Ultime lettere: ${row(V.lastLetters)}
- Vocali sul totale: ${V.vowelShareOfLetters}% — media vocali per parola: ${V.avgVowelsPerWord}
- Parole con doppia: ${V.wordsWithDoubleLetter.pct}% — con lettera ripetuta: ${V.wordsWithRepeatedLetter.pct}%
- Doppie più comuni: ${V.commonDoubles.map((x) => `${x.k.toUpperCase()} ${x.n}`).join(", ")}

## Migliori parole di partenza (copertura lettere, 5 lettere diverse)
${bestStarters.map((x, i) => `${i + 1}. ${x.w.toUpperCase()} — punteggio ${x.score}`).join("\n")}

## Migliori parole di partenza (copertura + verdi attesi)
${bestPositional.map((x, i) => `${i + 1}. ${x.w.toUpperCase()} — verdi attesi ${x.expectedGreens}, copertura ${x.score}`).join("\n")}

## Coppie di apertura (seconda parola senza lettere in comune)
${pairs.map((p) => `- ${p.first.toUpperCase()} → ${p.second.map((s) => `${s.w.toUpperCase()} (${s.score})`).join(", ")}`).join("\n")}

## Parole ricche di vocali
- Soluzioni con 4+ vocali: ${fourVowelsAnswers.map((w) => w.toUpperCase()).join(", ")}
- Parole accettate con 4+ vocali: ${fourVowelsValid.length} (esempi: ${fourVowelsValid.slice(0, 40).map((w) => w.toUpperCase()).join(", ")})
- Parole accettate con 4 vocali diverse: ${allFiveVowelsDistinct.map((w) => w.toUpperCase()).join(", ")}
`;
fs.writeFileSync(path.join(ROOT, "data/stats/letter-stats.md"), md);
console.log(md);
