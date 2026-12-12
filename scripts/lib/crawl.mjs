/**
 * Tiny crawler for the check scripts. Reads every URL from the sitemaps of a
 * running build (default http://localhost:3000, override with BASE_URL) and
 * fetches the HTML, rewriting the canonical origin to the local one.
 */
export const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const ORIGIN = "https://wordle-italiano.it";

export const toLocal = (u) => u.replace(ORIGIN, BASE);

export async function get(url, init) {
  const res = await fetch(toLocal(url), { redirect: "manual", ...init });
  return { status: res.status, headers: res.headers, text: res.status < 300 ? await res.text() : "" };
}

export async function sitemapUrls() {
  const index = await get(`${BASE}/sitemap.xml`);
  if (index.status !== 200) throw new Error(`sitemap.xml: HTTP ${index.status}. Avvia prima "npm run build && npm start".`);
  const maps = [...index.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const urls = [];
  for (const m of maps) {
    const r = await get(m);
    if (r.status !== 200) throw new Error(`${m}: HTTP ${r.status}`);
    urls.push(...[...r.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]));
  }
  return urls;
}

/** Fetches pages with limited concurrency. */
export async function fetchAll(urls, concurrency = 8) {
  const out = new Map();
  let i = 0;
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      while (i < urls.length) {
        const u = urls[i++];
        out.set(u, await get(u));
      }
    }),
  );
  return out;
}

export const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");

export function report(name, errors, warnings = []) {
  for (const w of warnings) console.log(`  avviso: ${w}`);
  for (const e of errors) console.log(`  ERRORE: ${e}`);
  console.log(errors.length ? `✗ ${name}: ${errors.length} errori` : `✓ ${name}: nessun errore`);
  if (errors.length) process.exitCode = 1;
}
