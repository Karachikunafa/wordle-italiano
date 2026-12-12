#!/usr/bin/env node
// Merges data/definitions-src/defs-*.json into data/definitions-it.json and
// checks that every daily answer has a definition and an example.
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const dir = path.join(ROOT, "data/definitions-src");
const answers = JSON.parse(fs.readFileSync(path.join(ROOT, "data/answers-it.json"), "utf8"));
const merged = {};
// defs-1..N first, then defs-fix-*.json overrides (corrections).
const files = fs.readdirSync(dir).filter((f) => /^defs-[\w-]+\.json$/.test(f));
const ordered = [...files.filter((f) => !f.startsWith("defs-fix")).sort(), ...files.filter((f) => f.startsWith("defs-fix")).sort()];
for (const f of ordered) {
  Object.assign(merged, JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
}
const out = {};
const missing = [];
for (const w of answers) {
  const d = merged[w];
  if (!d || !d.definizione || !d.esempio) { missing.push(w); continue; }
  const clean = { parola: d.parola || w, categoria: d.categoria, definizione: d.definizione.trim(), esempio: d.esempio.trim() };
  if (d.etimologia && d.etimologia.trim()) clean.etimologia = d.etimologia.trim();
  out[w] = clean;
}
fs.writeFileSync(path.join(ROOT, "data/definitions-it.json"), JSON.stringify(out) + "\n");
console.log(`definitions: ${Object.keys(out).length}/${answers.length}`);
if (missing.length) {
  console.error(`MISSING (${missing.length}): ${missing.join(", ")}`);
  process.exitCode = 1;
}
