#!/usr/bin/env node
/**
 * Finds every internal link (href="/…") on every sitemap URL and checks that it
 * answers 200 (or a redirect to a 200), and that #anchors exist on the target page.
 */
import { sitemapUrls, fetchAll, get, decode, report, BASE, ORIGIN } from "./lib/crawl.mjs";

const errors = [];
const pages = await fetchAll(await sitemapUrls());
const links = new Map(); // target -> first page that links to it

for (const [url, { text }] of pages) {
  const body = text.replace(/<script[\s\S]*?<\/script>/g, "");
  for (const m of body.matchAll(/href="([^"]+)"/g)) {
    const href = decode(m[1]);
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    if (/^\/_next\//.test(href)) continue;
    if (!links.has(href)) links.set(href, url.replace(ORIGIN, "") || "/");
  }
}

const cache = new Map();
async function resolve(path, hops = 0) {
  if (cache.has(path)) return cache.get(path);
  const r = await get(`${BASE}${path}`);
  let out = r;
  if (r.status >= 300 && r.status < 400 && hops < 5) {
    const loc = r.headers.get("location") ?? "";
    const next = loc.replace(BASE, "").replace(ORIGIN, "");
    out = next.startsWith("/") ? await resolve(next, hops + 1) : r;
  }
  cache.set(path, out);
  return out;
}

const targets = [...links.keys()];
let i = 0;
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (i < targets.length) {
      const href = targets[i++];
      const [path, hash] = href.split("#");
      const r = await resolve(path || "/");
      if (r.status !== 200) errors.push(`${links.get(href)} → ${href}: HTTP ${r.status}`);
      else if (hash && !new RegExp(`id="${hash.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`).test(r.text))
        errors.push(`${links.get(href)} → ${href}: ancora «#${hash}» inesistente`);
    }
  }),
);

console.log(`Controllati ${targets.length} link interni da ${pages.size} pagine.`);
report("check-links", errors);
