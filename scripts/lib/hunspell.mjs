// Minimal Hunspell expander for the Italian dictionary (dictionary-it).
// It applies SFX/PFX rules (with cross-product) to every stem in index.dic and
// returns the set of generated surface forms. Only what this .aff uses is
// supported: single-character flags, no continuation classes, no compounding.
import fs from "node:fs";
import path from "node:path";

function dictDir() {
  return path.resolve(process.cwd(), "node_modules", "dictionary-it");
}

function parseAff(text) {
  const rules = new Map(); // flag -> { type, cross, entries: [{strip, add, re}] }
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].trim().split(/\s+/);
    if ((parts[0] === "SFX" || parts[0] === "PFX") && parts.length === 4 && /^[YN]$/.test(parts[2])) {
      const [type, flag, cross, countStr] = parts;
      const count = Number(countStr);
      const entries = [];
      for (let j = 1; j <= count; j++) {
        const p = lines[i + j].trim().split(/\s+/);
        const strip = p[2] === "0" ? "" : p[2];
        const add = p[3] === "0" ? "" : p[3].split("/")[0];
        const cond = p[4] ?? ".";
        const re = type === "SFX" ? new RegExp(`${cond}$`) : new RegExp(`^${cond}`);
        entries.push({ strip, add, re });
      }
      rules.set(flag, { type, cross: cross === "Y", entries });
      i += count;
    }
  }
  return rules;
}

function applyRule(word, rule) {
  const out = [];
  for (const e of rule.entries) {
    if (!e.re.test(word)) continue;
    if (rule.type === "SFX") {
      if (e.strip && !word.endsWith(e.strip)) continue;
      out.push(word.slice(0, word.length - e.strip.length) + e.add);
    } else {
      if (e.strip && !word.startsWith(e.strip)) continue;
      out.push(e.add + word.slice(e.strip.length));
    }
  }
  return out;
}

/**
 * @returns {{ forms: Set<string>, lemmas: Set<string> }}
 * forms: generated lowercase forms of minLen..maxLen letters, lemmas: the bare stems of index.dic.
 */
export function expandDictionary({ minLen = 4, maxLen = 7 } = {}) {
  const keep = (w) => w.length >= minLen && w.length <= maxLen && /^[a-zàèéìíòóù]+$/.test(w);
  const dir = dictDir();
  const aff = parseAff(fs.readFileSync(path.join(dir, "index.aff"), "utf8"));
  const dicLines = fs.readFileSync(path.join(dir, "index.dic"), "utf8").split(/\r?\n/);
  const forms = new Set();
  const lemmas = new Set();
  for (const line of dicLines) {
    if (!line || line.startsWith("/") || /^\d+$/.test(line)) continue;
    const [stem, flagStr = ""] = line.split("/");
    if (!stem) continue;
    lemmas.add(stem);
    if (keep(stem)) forms.add(stem);
    const flags = [...flagStr].map((f) => aff.get(f)).filter(Boolean);
    const sfx = flags.filter((r) => r.type === "SFX");
    const pfx = flags.filter((r) => r.type === "PFX");
    const suffixed = [];
    for (const r of sfx) for (const w of applyRule(stem, r)) { if (keep(w)) forms.add(w); if (r.cross) suffixed.push(w); }
    for (const r of pfx) {
      for (const w of applyRule(stem, r)) if (keep(w)) forms.add(w);
      if (r.cross) for (const s of suffixed) for (const w of applyRule(s, r)) if (keep(w)) forms.add(w);
    }
  }
  return { forms, lemmas };
}
