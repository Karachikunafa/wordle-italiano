#!/usr/bin/env node
/**
 * Parses every <script type="application/ld+json"> on every sitemap URL and
 * checks the required properties for each schema.org type we emit.
 */
import { sitemapUrls, fetchAll, report, ORIGIN } from "./lib/crawl.mjs";

const REQUIRED = {
  WebSite: ["name", "url"],
  Organization: ["name", "url", "logo"],
  WebApplication: ["name", "url", "applicationCategory", "offers"],
  VideoGame: ["name", "url"],
  FAQPage: ["mainEntity"],
  BlogPosting: ["headline", "datePublished", "dateModified", "author", "publisher", "mainEntityOfPage", "image"],
  BreadcrumbList: ["itemListElement"],
  HowTo: ["name", "step"],
  DefinedTerm: ["name", "description"],
  Person: ["name", "url"],
};

const errors = [];
const seen = {};
const pages = await fetchAll(await sitemapUrls());

function checkNode(node, where) {
  if (Array.isArray(node)) return node.forEach((n) => checkNode(n, where));
  if (!node || typeof node !== "object") return;
  const types = [node["@type"]].flat().filter(Boolean);
  for (const t of types) {
    seen[t] = (seen[t] ?? 0) + 1;
    for (const prop of REQUIRED[t] ?? []) {
      const v = node[prop];
      if (v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) errors.push(`${where}: ${t} senza «${prop}»`);
    }
    if (t === "FAQPage")
      for (const q of node.mainEntity ?? [])
        if (q["@type"] !== "Question" || !q.name || !q.acceptedAnswer?.text) errors.push(`${where}: domanda FAQ incompleta`);
    if (t === "BreadcrumbList")
      (node.itemListElement ?? []).forEach((it, i) => {
        if (it.position !== i + 1 || !it.name || !it.item) errors.push(`${where}: BreadcrumbList elemento ${i + 1} non valido`);
      });
  }
  if (node["@graph"]) checkNode(node["@graph"], where);
}

for (const [url, { text }] of pages) {
  const where = url.replace(ORIGIN, "") || "/";
  const blocks = [...text.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (!blocks.length) errors.push(`${where}: nessun JSON-LD`);
  for (const b of blocks) {
    try {
      checkNode(JSON.parse(b), where);
    } catch (e) {
      errors.push(`${where}: JSON-LD non valido (${e.message})`);
    }
  }
  if (url !== `${ORIGIN}/` && !/"BreadcrumbList"/.test(text)) errors.push(`${where}: BreadcrumbList mancante`);
}

console.log(`Tipi trovati: ${Object.entries(seen).map(([t, n]) => `${t} ×${n}`).join(", ")}`);
for (const t of Object.keys(REQUIRED)) if (!seen[t]) errors.push(`nessuna pagina usa ${t}`);
report("check-jsonld", errors);
