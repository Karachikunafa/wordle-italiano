import { getAllPosts } from "@/lib/content/blog";
import { SITE, AUTHOR } from "@/config/site";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rfc822 = (d: string) => new Date(`${d}T08:00:00Z`).toUTCString();

/** RSS 2.0 feed of the blog, newest first. */
export function GET() {
  const posts = [...getAllPosts()].sort((a, b) => b.datePublished.localeCompare(a.datePublished));
  const items = posts
    .map(
      (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE.url}/blog/${p.slug}</link>
      <guid isPermaLink="true">${SITE.url}/blog/${p.slug}</guid>
      <pubDate>${rfc822(p.datePublished)}</pubDate>
      <dc:creator>${esc(AUTHOR.name)}</dc:creator>
      <description>${esc(p.description)}</description>
    </item>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Blog di ${esc(SITE.name)}</title>
    <link>${SITE.url}/blog</link>
    <description>${esc("Guide, strategie e curiosità sul gioco della parola del giorno in italiano.")}</description>
    <language>it-IT</language>
    <lastBuildDate>${rfc822(posts.map((p) => p.dateModified).sort().at(-1) ?? SITE.launchDate)}</lastBuildDate>
    <atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
