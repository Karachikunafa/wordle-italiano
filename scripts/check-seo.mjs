#!/usr/bin/env node
/**
 * On-page SEO checks on every sitemap URL of a running build:
 * unique title ≤60 chars, unique description ≤155 chars, exactly one <h1>,
 * self-referencing canonical, hreflang it-IT + x-default, <html lang="it">,
 * og:image, indexable, and no daily answers in the HTML of today's pages.
 */
import { sitemapUrls, fetchAll, decode, report, ORIGIN } from "./lib/crawl.mjs";

const errors = [];
const warnings = [];
const urls = await sitemapUrls();
const pages = await fetchAll(urls);
const titles = new Map();
const descs = new Map();

for (const [url, { status, text, headers }] of pages) {
  const p = url.replace(ORIGIN, "") || "/";
  if (status !== 200) {
    errors.push(`${p}: HTTP ${status}`);
    continue;
  }
  const title = decode(text.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  const desc = decode(text.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "");
  const canonical = text.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const h1 = (text.match(/<h1[\s>]/g) ?? []).length;
  if (!title) errors.push(`${p}: title mancante`);
  else if (title.length > 60) errors.push(`${p}: title di ${title.length} caratteri («${title}»)`);
  if (!desc) errors.push(`${p}: meta description mancante`);
  else if (desc.length > 155) errors.push(`${p}: description di ${desc.length} caratteri`);
  else if (desc.length < 70) warnings.push(`${p}: description corta (${desc.length})`);
  titles.set(title, [...(titles.get(title) ?? []), p]);
  descs.set(desc, [...(descs.get(desc) ?? []), p]);
  if (h1 !== 1) errors.push(`${p}: ${h1} tag <h1> (deve essere 1)`);
  const same = (a, b) => (a ?? "").replace(/\/$/, "") === b.replace(/\/$/, ""); // origin with or without "/" is the same URL
  if (!same(canonical, url)) errors.push(`${p}: canonical «${canonical}» invece di «${url}»`);
  if (!/hrefLang="it-IT"/i.test(text) || !/hrefLang="x-default"/i.test(text)) errors.push(`${p}: hreflang mancante`);
  if (!/<html[^>]*lang="it"/.test(text)) errors.push(`${p}: <html lang="it"> mancante`);
  if (!/property="og:image"/.test(text)) errors.push(`${p}: og:image mancante`);
  if (/<meta name="robots" content="[^"]*noindex/.test(text) || /noindex/.test(headers.get("x-robots-tag") ?? ""))
    errors.push(`${p}: pagina in sitemap ma noindex`);
}
for (const [t, ps] of titles) if (ps.length > 1) errors.push(`title duplicato «${t}»: ${ps.join(", ")}`);
for (const [d, ps] of descs) if (ps.length > 1) errors.push(`description duplicata su ${ps.join(", ")}`);

// The daily answer must never be in a static HTML page.
const api = await fetch(`${process.env.BASE_URL ?? "http://localhost:3000"}/api/puzzle`).then((r) => r.json()).catch(() => null);
if (api?.w) {
  const { decodeText } = await import("./lib/codec.mjs");
  const word = decodeText(api.w, String(api.number));
  for (const [url, { text }] of pages) {
    const visible = text.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").toLowerCase();
    if (word && new RegExp(`\\b${word}\\b`).test(visible) && !url.includes("/blog/") && !url.includes("/parola/"))
      warnings.push(`${url}: contiene la parola «${word}» (controlla che non sia la soluzione di oggi)`);
  }
}

console.log(`Controllate ${pages.size} pagine.`);
report("check-seo", errors, warnings);
