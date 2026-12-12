#!/usr/bin/env node
/**
 * Notifies IndexNow (Bing, Yandex, Seznam, Naver…) of every URL in the live
 * sitemap. Run after each deploy, or daily so the new /parola/N page is picked up:
 *   node scripts/indexnow.mjs            -> all URLs
 *   node scripts/indexnow.mjs --recent   -> only URLs with lastmod in the last 2 days
 * The key file is public/<key>.txt; set INDEXNOW_KEY to use a different key.
 */
import fs from "node:fs";
import path from "node:path";

const HOST = "wordle-italiano.it";
const SITE = `https://${HOST}`;
const keyFile = fs.readdirSync(path.join(process.cwd(), "public")).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
const KEY = process.env.INDEXNOW_KEY ?? keyFile?.replace(/\.txt$/, "");
if (!KEY) throw new Error("Chiave IndexNow non trovata: crea public/<chiave>.txt o imposta INDEXNOW_KEY.");

const recent = process.argv.includes("--recent");
const since = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);

const xml = async (u) => (await fetch(u)).text();
const index = await xml(`${SITE}/sitemap.xml`);
const urls = [];
for (const [, map] of index.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const body = await xml(map);
  for (const [, loc, lastmod] of body.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><\/url>/g))
    if (!recent || lastmod >= since) urls.push(loc);
}
if (!urls.length) {
  console.log("Nessun URL da inviare.");
  process.exit(0);
}

// IndexNow accepts up to 10,000 URLs per request.
for (let i = 0; i < urls.length; i += 10000) {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls.slice(i, i + 10000) }),
  });
  console.log(`IndexNow: ${Math.min(10000, urls.length - i)} URL → HTTP ${res.status}`);
}
