import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { CATEGORIES, type CategorySlug } from "@/config/site";

export type Faq = { q: string; a: string };

export type PostMeta = {
  title: string;
  metaTitle: string;
  description: string;
  slug: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  pillar: "A" | "B" | "C" | "D";
  category: CategorySlug;
  isPillar: boolean;
  author: string;
  datePublished: string;
  dateModified: string;
  readingMinutes: number;
  featuredImageAlt: string;
  inBreve: string;
  tldr: string[];
  faq: Faq[];
  related: string[];
  howTo?: { name: string; steps: { name: string; text: string }[] };
};

export type Post = PostMeta & { content: string; wordCount: number; headings: Heading[] };
export type Heading = { depth: 2 | 3; text: string; id: string };

const DIR = path.join(process.cwd(), "content", "blog");

/** Same slug algorithm used by the MDX heading components. */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function plain(md: string): string {
  return md.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "").trim();
}

let cache: Post[] | null = null;

export function getAllPosts(): Post[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".mdx"));
  const posts = files.map((f) => {
    const raw = fs.readFileSync(path.join(DIR, f), "utf8");
    const { data, content } = matter(raw);
    const meta = data as PostMeta;
    const headings: Heading[] = [];
    for (const line of content.split(/\r?\n/)) {
      const m = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
      if (m) {
        const text = plain(m[2]);
        headings.push({ depth: m[1].length as 2 | 3, text, id: slugify(text) });
      }
    }
    const text = content.replace(/<[^>]+>/g, " ");
    return {
      ...meta,
      slug: meta.slug ?? f.replace(/\.mdx$/, ""),
      isPillar: !!meta.isPillar,
      secondaryKeywords: meta.secondaryKeywords ?? [],
      tldr: meta.tldr ?? [],
      faq: meta.faq ?? [],
      related: meta.related ?? [],
      datePublished: String(meta.datePublished),
      dateModified: String(meta.dateModified ?? meta.datePublished),
      content,
      wordCount: text.split(/\s+/).filter(Boolean).length,
      headings,
    } satisfies Post;
  });
  // Pillars first inside each category, then newest.
  posts.sort((a, b) => a.pillar.localeCompare(b.pillar) || Number(b.isPillar) - Number(a.isPillar) || a.title.localeCompare(b.title, "it"));
  cache = posts;
  return posts;
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

export function getPillar(pillar: Post["pillar"]): Post | undefined {
  return getAllPosts().find((p) => p.pillar === pillar && p.isPillar);
}

export function categoryOf(slug: CategorySlug) {
  return CATEGORIES.find((c) => c.slug === slug)!;
}

/** Plain text version of an article (for llms-full.txt). */
export function postToPlainText(p: Post): string {
  const body = p.content
    .replace(/<Tiles\s+word="([^"]+)"\s+states="([^"]+)"\s*\/>/g, (_m, w: string, s: string) => {
      const names: Record<string, string> = { c: "verde", p: "gialla", a: "grigia" };
      return `[Esempio: ${[...w].map((l, i) => `${l} ${names[s[i]] ?? ""}`).join(", ")}]`;
    })
    .replace(/<PlayCta\s*\/>/g, "")
    .replace(/<Callout[^>]*title="([^"]*)"[^>]*>/g, "$1: ")
    .replace(/<\/?Callout>/g, "")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, t: string, href: string) => `${t} (${href.startsWith("/") ? `https://wordle-italiano.it${href}` : href})`)
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  const faq = p.faq.map((f) => `D: ${f.q}\nR: ${f.a}`).join("\n\n");
  return `# ${p.title}\nURL: https://wordle-italiano.it/blog/${p.slug}\nUltimo aggiornamento: ${p.dateModified}\n\nIn breve: ${p.inBreve}\n\n${p.tldr.map((t) => `- ${t}`).join("\n")}\n\n${body}${faq ? `\n\n## Domande frequenti\n\n${faq}` : ""}\n`;
}
