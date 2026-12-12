#!/usr/bin/env node
/**
 * Builds the five printable worksheets in public/schede/*.pdf.
 *
 * Dependency-free: a tiny PDF writer (Helvetica / Helvetica-Bold, WinAnsi).
 * Safety rule: worksheets are static files, so they must never contain a
 * daily answer. Exercises use 4-, 6- and 7-letter words only, and the build
 * fails if any word in them is in data/answers-it.json.
 *
 * Usage: node scripts/build-schede.mjs
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const ANSWERS = new Set(readJson("data/answers-it.json"));
const VALID = Object.fromEntries([4, 5, 6, 7].map((n) => [n, new Set(readJson(`public/data/valid-${n}.json`))]));
const OUT = path.join(root, "public/schede");

// ----------------------------------------------------------------- game logic
function evaluate(guess, answer) {
  const res = Array(guess.length).fill("a");
  const rem = {};
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) res[i] = "c";
    else rem[answer[i]] = (rem[answer[i]] ?? 0) + 1;
  }
  for (let i = 0; i < guess.length; i++) {
    if (res[i] === "c") continue;
    if (rem[guess[i]] > 0) {
      res[i] = "p";
      rem[guess[i]]--;
    }
  }
  return res.join("");
}

const used = new Set();
function check(word, { mustBeValid = true } = {}) {
  if (ANSWERS.has(word)) throw new Error(`"${word}" è una soluzione del giorno: non può stare in una scheda.`);
  if (mustBeValid && !VALID[word.length]?.has(word)) throw new Error(`"${word}" non è nell'elenco valido (${word.length} lettere).`);
  used.add(word);
  return word;
}

// ----------------------------------------------------------------- PDF writer
const W = 595.28;
const H = 841.89;
const M = 48; // margin

// Helvetica AFM widths (1/1000 em) for the characters we use; others ≈ 556.
const WID = {
  " ": 278, "!": 278, '"': 355, "'": 191, "(": 333, ")": 333, ",": 278, "-": 333, ".": 278, "/": 278, ":": 278, ";": 278, "?": 556,
  "«": 556, "»": 556, "–": 556, "’": 222, "…": 1000, "_": 556, "+": 584, "=": 584, "*": 389, "#": 556, "·": 278,
  a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556, i: 222, j: 222, k: 500, l: 222, m: 833, n: 556, o: 556, p: 556,
  q: 556, r: 333, s: 500, t: 278, u: 556, v: 500, w: 722, x: 500, y: 500, z: 500,
  A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667,
  Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611,
};
const baseChar = (ch) => ch.normalize("NFD")[0];
const textWidth = (s, size, bold = false) =>
  ([...s].reduce((t, ch) => t + (WID[ch] ?? WID[baseChar(ch)] ?? 556), 0) / 1000) * size * (bold ? 1.07 : 1);

// WinAnsi encoding for the non-Latin-1 characters we use.
const WINANSI = { "–": 0x96, "—": 0x97, "’": 0x92, "‘": 0x91, "“": 0x93, "”": 0x94, "…": 0x85, "•": 0x95 };
function pdfString(s) {
  const bytes = [];
  for (const ch of s) {
    let code = WINANSI[ch] ?? ch.codePointAt(0);
    if (code > 255) code = 0x3f; // "?"
    if (code === 0x28 || code === 0x29 || code === 0x5c) bytes.push(0x5c);
    bytes.push(code);
  }
  return Buffer.from(bytes).toString("latin1");
}

const COLORS = {
  c: [0.18, 0.49, 0.31], // green
  p: [0.79, 0.62, 0.1], // yellow
  a: [0.47, 0.5, 0.53], // grey
  ink: [0.09, 0.13, 0.17],
  muted: [0.32, 0.38, 0.44],
  line: [0.75, 0.74, 0.7],
  brand: [0.18, 0.49, 0.31],
  red: [0.8, 0.17, 0.2],
};
const rgb = (c, stroke = false) => `${c.map((v) => v.toFixed(3)).join(" ")} ${stroke ? "RG" : "rg"}`;

class Page {
  ops = [];
  y = M;
  text(str, x, y, { size = 11, bold = false, color = COLORS.ink } = {}) {
    this.ops.push(`BT ${rgb(color)} /${bold ? "F2" : "F1"} ${size} Tf ${x.toFixed(2)} ${(H - y).toFixed(2)} Td (${pdfString(str)}) Tj ET`);
  }
  center(str, cx, y, opts = {}) {
    this.text(str, cx - textWidth(str, opts.size ?? 11, opts.bold) / 2, y, opts);
  }
  rect(x, y, w, h, { fill, stroke, lw = 1 } = {}) {
    const r = `${x.toFixed(2)} ${(H - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re`;
    if (fill && stroke) this.ops.push(`${rgb(fill)} ${rgb(stroke, true)} ${lw} w ${r} B`);
    else if (fill) this.ops.push(`${rgb(fill)} ${r} f`);
    else this.ops.push(`${rgb(stroke ?? COLORS.line, true)} ${lw} w ${r} S`);
  }
  line(x1, y1, x2, y2, { color = COLORS.line, lw = 0.8 } = {}) {
    this.ops.push(`${rgb(color, true)} ${lw} w ${x1.toFixed(2)} ${(H - y1).toFixed(2)} m ${x2.toFixed(2)} ${(H - y2).toFixed(2)} l S`);
  }
  /** Wrapped paragraph starting at the cursor; advances the cursor. */
  para(str, { size = 11, bold = false, color = COLORS.ink, x = M, width = W - 2 * M, gap = 6 } = {}) {
    const lh = size * 1.4;
    let line = "";
    for (const word of str.split(/\s+/)) {
      const t = line ? `${line} ${word}` : word;
      if (textWidth(t, size, bold) > width && line) {
        this.text(line, x, this.y + size, { size, bold, color });
        this.y += lh;
        line = word;
      } else line = t;
    }
    if (line) {
      this.text(line, x, this.y + size, { size, bold, color });
      this.y += lh;
    }
    this.y += gap;
  }
  heading(str, size = 14) {
    this.y += 4;
    this.para(str, { size, bold: true, gap: 4 });
  }
  /** One row of tiles. states: string of c/p/a, or null for empty tiles. */
  tiles(word, states, x, y, s = 26) {
    const g = 4;
    for (let i = 0; i < word.length; i++) {
      const tx = x + i * (s + g);
      const st = states?.[i];
      if (st) {
        this.rect(tx, y, s, s, { fill: COLORS[st] });
        // Non-colour cues so the sheets work in black and white too.
        if (st === "c") this.rect(tx + 4, y + s - 4, s - 8, 2, { fill: [1, 1, 1] });
        if (st === "p") this.rect(tx + s - 7, y + 3, 4, 4, { fill: [1, 1, 1] });
      } else this.rect(tx, y, s, s, { stroke: COLORS.ink, lw: 1.1 });
      if (word[i] && word[i] !== " ") this.center(word[i].toUpperCase(), tx + s / 2, y + s * 0.68, { size: s * 0.5, bold: true, color: st ? [1, 1, 1] : COLORS.ink });
    }
    return word.length * (s + g) - g;
  }
}

function header(page, n, title, subtitle) {
  page.rect(0, 0, W, 6, { fill: [0, 0.57, 0.27] });
  page.rect(W / 3, 0, W / 3, 6, { fill: [0.96, 0.96, 0.96] });
  page.rect((2 * W) / 3, 0, W / 3, 6, { fill: [0.81, 0.17, 0.22] });
  page.text(`SCHEDA ${n}`, M, M + 4, { size: 9, bold: true, color: COLORS.brand });
  page.y = M + 12;
  page.para(title, { size: 20, bold: true, gap: 2 });
  page.para(subtitle, { size: 11, color: COLORS.muted, gap: 8 });
  page.text("Nome ______________________   Classe _______   Data ____________", M, page.y + 10, { size: 10, color: COLORS.muted });
  page.y += 26;
}

function legend(page) {
  const y = page.y;
  const items = [
    ["c", "Verde (con barra): lettera giusta al posto giusto"],
    ["p", "Giallo (con punto): lettera presente, ma in un altro posto"],
    ["a", "Grigio: lettera assente"],
  ];
  items.forEach(([st, label], i) => {
    page.tiles("a", st, M, y + i * 20, 15);
    page.text(label, M + 22, y + i * 20 + 11, { size: 9.5 });
  });
  page.y = y + 66;
}

function footer(page, n, total) {
  page.line(M, H - 34, W - M, H - 34);
  page.text("Parolì · wordle-italiano.it/wordle-a-scuola/schede · libera per uso didattico", M, H - 22, { size: 8, color: COLORS.muted });
  const s = `Pagina ${n} di ${total}`;
  page.text(s, W - M - textWidth(s, 8), H - 22, { size: 8, color: COLORS.muted });
}

function writePdf(file, pages, title) {
  const objs = [];
  const add = (s) => objs.push(s) && objs.length;
  const catalog = add("");
  const pagesObj = add("");
  const f1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const f2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const kids = [];
  pages.forEach((p, i) => {
    footer(p, i + 1, pages.length);
    const stream = p.ops.join("\n");
    const content = add(`<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`);
    kids.push(
      add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${content} 0 R >>`),
    );
  });
  const info = add(`<< /Title (${pdfString(title)}) /Author (Parolì) /Producer (build-schede.mjs) >>`);
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R /Lang (it-IT) >>`;
  objs[pagesObj - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] /Count ${kids.length} >>`;
  let out = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(Buffer.byteLength(out, "latin1"));
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = Buffer.byteLength(out, "latin1");
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  fs.writeFileSync(path.join(OUT, file), Buffer.from(out, "latin1"));
}

// Deterministic shuffle so the PDFs are reproducible.
function shuffled(arr, seed) {
  const a = [...arr];
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ======================================================= Scheda 1: griglie
function scheda1() {
  const p1 = new Page();
  header(p1, 1, "Griglie vuote per giocare in classe", "Per la sfida a squadre o il Duello tra gruppi: chi sceglie la parola colora le caselle dopo ogni tentativo.");
  legend(p1);
  const top = p1.y + 6;
  for (let g = 0; g < 4; g++) {
    const x = M + (g % 2) * 255;
    const y = top + Math.floor(g / 2) * 290;
    p1.text(`Partita ${g + 1}`, x, y, { size: 11, bold: true });
    for (let r = 0; r < 6; r++) p1.tiles("     ", null, x, y + 10 + r * 34, 30);
    p1.text("Parola segreta: ______________", x, y + 222, { size: 10 });
    p1.text("Tentativi usati: ____ / 6", x, y + 240, { size: 10 });
  }
  // Example game on the last page (no solutions needed for blank grids).
  const p2 = new Page();
  header(p2, 1, "Esempio svolto e alfabeto", "Una partita completa con una parola di 6 lettere, per mostrare alla classe come si colorano le caselle.");
  legend(p2);
  const answer = check("tavolo");
  const guesses = ["parete", "carota", "favola", "tavolo"].map((w) => check(w));
  guesses.forEach((g, r) => {
    p2.tiles(g, evaluate(g, answer), M, p2.y + r * 34, 30);
    p2.text(explain(g, answer), M + 218, p2.y + r * 34 + 19, { size: 9.5, color: COLORS.muted });
  });
  p2.y += guesses.length * 34 + 14;
  p2.heading("Alfabeto da spuntare");
  p2.para("Durante la partita cancella le lettere grigie e cerchia quelle verdi o gialle.", { size: 10, color: COLORS.muted });
  const alpha = "ABCDEFGHILMNOPQRSTUVZ";
  for (let k = 0; k < 4; k++) {
    p2.text(`Partita ${k + 1}`, M, p2.y + 18, { size: 10, bold: true });
    [...alpha].forEach((ch, i) => p2.tiles(ch, null, M + 60 + i * 21.5, p2.y + 4, 18));
    p2.y += 32;
  }
  p2.y += 8;
  p2.para("Nell'alfabeto italiano di base mancano J, K, W, X e Y: compaiono solo in parole straniere, che nel gioco non si usano.", { size: 10 });
  writePdf("scheda-1-griglie-vuote.pdf", [p1, p2], "Scheda 1 – Griglie vuote per giocare in classe");
}

function explain(g, answer) {
  const st = evaluate(g, answer);
  if (st === "c".repeat(g.length)) return "Tutte verdi: parola indovinata!";
  const c = [...g].filter((_, i) => st[i] === "c").map((x) => x.toUpperCase());
  const p = [...g].filter((_, i) => st[i] === "p").map((x) => x.toUpperCase());
  const parts = [];
  if (c.length) parts.push(`al posto giusto: ${c.join(", ")}`);
  if (p.length) parts.push(`da spostare: ${p.join(", ")}`);
  return parts.length ? parts.join(" · ") : "Nessuna lettera presente.";
}

// ======================================================= Scheda 2: primaria
function scheda2() {
  const items = [
    ["cane", "pane", "Animale domestico che abbaia."],
    ["mela", "vela", "Frutto rosso, giallo o verde."],
    ["sole", "sale", "Ci scalda e ci illumina di giorno."],
    ["nave", "neve", "Grande imbarcazione che va per mare."],
    ["rana", "lana", "Animale verde che salta e gracida."],
    ["luna", "lume", "La vediamo in cielo di notte."],
  ].map(([w, g, hint]) => [check(w), check(g), hint]);
  const p1 = new Page();
  header(p1, 2, "Indovina la parola (primaria)", "Parole di 4 lettere. Leggi l'indizio, guarda i colori del primo tentativo e scrivi la parola giusta.");
  legend(p1);
  items.forEach(([w, g, hint], i) => {
    const y = p1.y + i * 92;
    p1.text(`${i + 1}. ${hint}`, M, y + 12, { size: 11.5, bold: true });
    p1.text("Primo tentativo:", M, y + 40, { size: 10, color: COLORS.muted });
    p1.tiles(g, evaluate(g, w), M + 100, y + 22, 28);
    p1.text("La parola è:", M + 260, y + 40, { size: 10, color: COLORS.muted });
    p1.tiles("    ", null, M + 330, y + 22, 28);
    p1.line(M, y + 66, W - M, y + 66, { color: [0.9, 0.89, 0.86] });
  });
  const p2 = new Page();
  header(p2, 2, "Soluzioni – Indovina la parola", "Per l'insegnante. Ogni soluzione è con il ragionamento da far emergere in classe.");
  items.forEach(([w, g], i) => {
    p2.tiles(w, "cccc", M, p2.y, 24);
    p2.text(`${i + 1}. ${w.toUpperCase()}`, M + 120, p2.y + 16, { size: 12, bold: true });
    p2.text(`Da ${g.toUpperCase()}: ${explain(g, w)}`, M + 220, p2.y + 16, { size: 9.5, color: COLORS.muted });
    p2.y += 40;
  });
  p2.y += 10;
  p2.heading("Per continuare");
  p2.para("Fate inventare ai bambini un indizio per una parola di 4 lettere e giocate alla lavagna. Online si può usare la modalità a 4 lettere di «Gioca illimitato».", { size: 10.5 });
  writePdf("scheda-2-primaria.pdf", [p1, p2], "Scheda 2 – Indovina la parola (primaria)");
}

// ======================================================= Scheda 3: deduzione
function scheda3() {
  const targets = ["matita", "scuola", "chiave", "gelato", "pianta", "strada"].map((w) => check(w));
  const guessPool = ["carota", "parete", "fiocco", "lucido", "sonate", "molare"].filter((w) => VALID[6].has(w));
  // Distractors come from a hand-picked pool of everyday words (no obscure dictionary forms).
  const distractPool = (
    "patata banana cavolo gomito lavoro fucile pagina tavolo piatto giallo domani bianco cucina nuvola sapone quadro " +
    "limone arance divano camino giorno estate serata stella pineta foglia radice albero frutta salame panino maglia " +
    "scarpa giacca camera piazza chiesa teatro cinema salita stanza spalla palato pirata canale motore pittore orto"
  ).split(" ").filter((w) => w.length === 6 && VALID[6].has(w) && !ANSWERS.has(w));
  const items = targets.map((t, k) => {
    const guesses = guessPool
      .filter((g) => g !== t)
      .map((g) => [g, evaluate(g, t)])
      .sort((a, b) => score(b[1]) - score(a[1]))
      .slice(0, 2);
    for (const [g] of guesses) check(g);
    const consistent = (w) => guesses.every(([g, st]) => evaluate(g, w) === st);
    const near = shuffled(distractPool, 7 + k)
      .filter((w) => w !== t && !consistent(w))
      .sort((a, b) => overlap(b, t) - overlap(a, t))
      .slice(0, 3);
    if (near.length < 3) throw new Error(`Distrattori insufficienti per ${t}`);
    const options = shuffled([t, ...near], 3 + k);
    options.forEach((o) => check(o));
    return { t, guesses, options };
  });
  const p1 = new Page();
  header(p1, 3, "Deduzione e logica (secondaria)", "Parole di 6 lettere. Guarda i due tentativi: una sola delle quattro parole proposte rispetta tutti i colori. Quale?");
  legend(p1);
  items.forEach(({ guesses, options }, i) => {
    const y = p1.y + i * 104;
    p1.text(`${i + 1}.`, M, y + 16, { size: 12, bold: true });
    guesses.forEach(([g, st], r) => p1.tiles(g, st, M + 20, y + r * 28, 24));
    options.forEach((o, j) => {
      p1.rect(M + 220, y + 6 + j * 15 - 8, 9, 9, { stroke: COLORS.ink });
      p1.text(o.toUpperCase(), M + 236, y + 6 + j * 15, { size: 10.5, bold: true });
    });
    p1.text("Perché? ________________________", M + 330, y + 20, { size: 9.5, color: COLORS.muted });
    p1.text("_________________________________", M + 330, y + 42, { size: 9.5, color: COLORS.muted });
    p1.line(M, y + 76, W - M, y + 76, { color: [0.9, 0.89, 0.86] });
  });
  const p2 = new Page();
  header(p2, 3, "Soluzioni – Deduzione e logica", "Per l'insegnante: la risposta e il motivo per cui le altre parole vanno scartate.");
  items.forEach(({ t, guesses, options }, i) => {
    p2.para(`${i + 1}. ${t.toUpperCase()}`, { size: 12, bold: true, gap: 0 });
    for (const o of options.filter((o) => o !== t)) {
      const [g, st] = guesses.find(([g, st]) => evaluate(g, o) !== st);
      p2.para(`${o.toUpperCase()}: no. Secondo ${g.toUpperCase()}, ${reason(g, st, o)}.`, { size: 9.5, color: COLORS.muted, gap: 0 });
    }
    p2.y += 8;
  });
  writePdf("scheda-3-deduzione-secondaria.pdf", [p1, p2], "Scheda 3 – Deduzione e logica (secondaria)");
}
const score = (st) => [...st].filter((x) => x !== "a").length * 2 + [...st].filter((x) => x === "c").length;
const overlap = (a, b) => [...new Set(a)].filter((ch) => b.includes(ch)).length;
/** Why word o breaks the clue (guess g with colours st), stated as a rule. */
function reason(g, st, o) {
  const L = (i) => g[i].toUpperCase();
  for (let i = 0; i < g.length; i++) if (st[i] === "c" && o[i] !== g[i]) return `la ${i + 1}ª lettera deve essere ${L(i)}`;
  for (let i = 0; i < g.length; i++) if (st[i] === "p" && o[i] === g[i]) return `la ${L(i)} non può stare in ${i + 1}ª posizione`;
  for (let i = 0; i < g.length; i++) if (st[i] === "p" && !o.includes(g[i])) return `deve contenere la ${L(i)}`;
  for (let i = 0; i < g.length; i++) {
    const known = [...g].some((ch, j) => ch === g[i] && st[j] !== "a");
    if (st[i] === "a" && !known && o.includes(g[i])) return `non può contenere la ${L(i)}`;
  }
  for (let i = 0; i < g.length; i++) {
    const need = [...g].filter((ch, j) => ch === g[i] && st[j] !== "a").length;
    const have = [...o].filter((ch) => ch === g[i]).length;
    if (need > 1 && have < need) return `deve contenere almeno ${need === 2 ? "due" : need} volte la ${L(i)}`;
  }
  return "il numero di lettere ripetute non torna";
}

// ======================================================= Scheda 4: definizioni
function scheda4() {
  const words = [
    ["bussola", "Strumento con un ago magnetico che indica il nord."],
    ["vulcano", "Montagna da cui possono uscire lava, cenere e gas."],
    ["ombrello", "Oggetto che si apre per ripararsi dalla pioggia."],
    ["forbici", "Attrezzo a due lame incrociate per tagliare carta o stoffa."],
    ["alveare", "Casa in cui vivono le api e producono il miele."],
    ["faro", "Torre con una luce potente che guida le navi di notte."],
    ["cometa", "Corpo celeste con una lunga coda luminosa."],
    ["orologio", "Strumento che segna le ore e i minuti."],
  ].map(([w, d]) => [check(w, { mustBeValid: false }), d]);
  const letters = "ABCDEFGH";
  const defs = shuffled(words.map((w, i) => ({ d: w[1], i })), 42);
  const p1 = new Page();
  header(p1, 4, "Parole e definizioni", "Collega ogni parola alla sua definizione: scrivi la lettera giusta nel quadratino. Poi scegli una parola e usala in una frase.");
  p1.y += 4;
  const col = p1.y;
  words.forEach(([w], i) => {
    p1.rect(M, col + i * 46, 18, 18, { stroke: COLORS.ink });
    p1.text(`${i + 1}. ${w.toUpperCase()}`, M + 28, col + i * 46 + 13, { size: 12, bold: true });
  });
  p1.y = col;
  defs.forEach(({ d }, j) => {
    p1.y = col + j * 46;
    p1.para(`${letters[j]}. ${d}`, { size: 10.5, x: M + 170, width: W - 2 * M - 170 });
  });
  p1.y = col + 8 * 46 + 6;
  p1.heading("La mia frase");
  for (let k = 0; k < 3; k++) {
    p1.line(M, p1.y + 24, W - M, p1.y + 24, { color: COLORS.line });
    p1.y += 26;
  }
  p1.y += 6;
  p1.heading("Sfida: quante lettere?");
  p1.para("Conta le lettere di ogni parola e dividile in tre gruppi: 4 lettere, 6–7 lettere, 8 lettere. Quale gruppo è più numeroso?", { size: 10.5 });
  const p2 = new Page();
  header(p2, 4, "Soluzioni – Parole e definizioni", "Per l'insegnante.");
  words.forEach(([w, d], i) => {
    const j = defs.findIndex((x) => x.i === i);
    p2.para(`${i + 1} – ${letters[j]}   ${w.toUpperCase()}: ${d}`, { size: 11, gap: 2 });
  });
  p2.y += 8;
  p2.para("Sfida: 4 lettere: FARO. 6–7 lettere: BUSSOLA, VULCANO, FORBICI, ALVEARE, COMETA. 8 lettere: OMBRELLO, OROLOGIO. Il gruppo più numeroso è quello da 6–7 lettere.", { size: 10.5 });
  writePdf("scheda-4-parole-e-definizioni.pdf", [p1, p2], "Scheda 4 – Parole e definizioni");
}

// ======================================================= Scheda 5: italiano L2
function scheda5() {
  const items = [
    ["pane", "cane", "Dal fornaio compro il ____ fresco ogni mattina."],
    ["mare", "male", "D'estate andiamo al ____ a nuotare."],
    ["chiave", "chiodo", "Per aprire la porta uso la ______."],
    ["pranzo", "prezzo", "È l'una: è ora di ______."],
    ["autobus", "autista", "L'_______ numero 4 passa ogni dieci minuti."],
    ["ragazzo", "ragazza", "Marco è un _______ simpatico e gentile."],
  ].map(([w, g, s]) => [check(w), check(g), s]);
  const p1 = new Page();
  header(p1, 5, "Italiano L2 (livello A2–B2)", "Completa la frase. Il tentativo colorato ti aiuta: il numero di caselle è il numero di lettere della parola.");
  legend(p1);
  items.forEach(([w, g, s], i) => {
    const y = p1.y + i * 78;
    p1.text(`${i + 1}. ${s}`, M, y + 12, { size: 11.5 });
    p1.text("Indizio:", M, y + 40, { size: 9.5, color: COLORS.muted });
    p1.tiles(g, evaluate(g, w), M + 48, y + 24, 24);
    p1.text("Risposta:", M + 270, y + 40, { size: 9.5, color: COLORS.muted });
    p1.tiles(" ".repeat(w.length), null, M + 322, y + 24, 24);
  });
  const p2 = new Page();
  header(p2, 5, "Parole utili e soluzioni", "Il lessico per giocare e le risposte della pagina precedente.");
  p2.heading("Parole utili per giocare");
  [
    ["il tentativo", "ogni parola che provi a scrivere (ne hai sei)."],
    ["la lettera", "A, B, C…; la parola del gioco ne ha cinque."],
    ["la vocale / la consonante", "A, E, I, O, U sono vocali; le altre lettere sono consonanti."],
    ["al posto giusto", "nella posizione corretta (casella verde)."],
    ["indovinare", "trovare la risposta giusta."],
    ["la parola segreta", "la parola da scoprire."],
  ].forEach(([t, d]) => p2.para(`${t}: ${d}`, { size: 10.5, gap: 1 }));
  p2.y += 8;
  p2.heading("Soluzioni");
  items.forEach(([w, g, s], i) => {
    p2.para(`${i + 1}. ${s.replace(/_+/, w.toUpperCase())}`, { size: 10.5, gap: 0 });
    p2.para(`Indizio ${g.toUpperCase()}: ${explain(g, w)}`, { size: 9.5, color: COLORS.muted, gap: 4 });
  });
  writePdf("scheda-5-italiano-l2.pdf", [p1, p2], "Scheda 5 – Italiano L2 (A2–B2)");
}

fs.mkdirSync(OUT, { recursive: true });
scheda1();
scheda2();
scheda3();
scheda4();
scheda5();
for (const w of used) if (w.length === 5 && ANSWERS.has(w)) throw new Error(`Leak: ${w}`);
console.log(`Schede create in public/schede (${used.size} parole controllate, nessuna soluzione del giorno).`);
