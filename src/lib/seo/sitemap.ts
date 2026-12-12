import "server-only";
import { SITE, CATEGORIES, AUTHOR } from "@/config/site";
import { getAllPosts } from "@/lib/content/blog";
import { dateForPuzzleNumber, romeDateString, todayPuzzleNumber } from "@/lib/game/date";

export type UrlEntry = { path: string; lastmod: string };

export const SITEMAPS = ["pagine", "blog", "parole"] as const;
export type SitemapName = (typeof SITEMAPS)[number];

const latest = (dates: string[]) => dates.sort().at(-1) ?? SITE.launchDate;

export function sitemapEntries(name: SitemapName): UrlEntry[] {
  const today = romeDateString();
  const posts = getAllPosts();
  const blogUpdated = latest(posts.map((p) => p.dateModified));
  if (name === "pagine") {
    const daily = ["/", "/soluzione-di-oggi", "/archivio"].map((path) => ({ path, lastmod: today }));
    const stable = [
      "/gioca-illimitato",
      "/duello",
      "/classifica",
      "/wordle-a-scuola/schede",
      "/chi-siamo",
      `/autore/${AUTHOR.slug}`,
      "/politica-editoriale",
      "/contatti",
      "/privacy",
      "/cookie",
    ].map((path) => ({ path, lastmod: path.startsWith("/autore") ? blogUpdated : SITE.launchDate }));
    return [...daily, ...stable];
  }
  if (name === "blog") {
    return [
      { path: "/blog", lastmod: blogUpdated },
      ...CATEGORIES.map((c) => ({
        path: `/blog/categoria/${c.slug}`,
        lastmod: latest(posts.filter((p) => p.category === c.slug).map((p) => p.dateModified)),
      })),
      ...posts.map((p) => ({ path: `/blog/${p.slug}`, lastmod: p.dateModified })),
    ];
  }
  // parole: only past puzzles (never today's or future words). A word page goes live the day after its puzzle.
  const n = todayPuzzleNumber();
  return Array.from({ length: Math.max(0, n - 1) }, (_, i) => ({ path: `/parola/${i + 1}`, lastmod: dateForPuzzleNumber(i + 2) }));
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export function urlsetXml(entries: UrlEntry[]): string {
  const body = entries
    .map((e) => `<url><loc>${esc(e.path === "/" ? SITE.url + "/" : SITE.url + e.path)}</loc><lastmod>${e.lastmod}</lastmod></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export function indexXml(): string {
  const body = SITEMAPS.map((name) => {
    const lastmod = latest(sitemapEntries(name).map((e) => e.lastmod));
    return `<sitemap><loc>${SITE.url}/sitemaps/${name}.xml</loc><lastmod>${lastmod}</lastmod></sitemap>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}

export const xmlHeaders = { "Content-Type": "application/xml; charset=utf-8" };
