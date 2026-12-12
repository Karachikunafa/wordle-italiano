import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PostCard } from "@/components/blog/PostCard";
import { BlogSearch } from "@/components/blog/BlogSearch";
import { CATEGORIES, SITE } from "@/config/site";
import { getAllPosts } from "@/lib/content/blog";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  title: `Blog: guide, strategie e curiosità sulle parole | ${SITE.name}`,
  description: "Guide, strategie, dati originali sulle lettere italiane e curiosità sul gioco di parole del giorno. Articoli chiari e aggiornati.",
  path: "/blog",
});

export default function BlogPage() {
  const posts = getAllPosts();
  const cards = posts.map((p) => ({
    slug: p.slug, title: p.title, description: p.description, category: p.category, isPillar: p.isPillar,
    dateModified: p.dateModified, readingMinutes: p.readingMinutes, keywords: [p.primaryKeyword, ...p.secondaryKeywords].join(" "),
  }));
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ name: "Blog", href: "/blog" }]} />
      <h1 className="text-[length:var(--step-3)] font-bold">Il blog di {SITE.name}</h1>
      <p className="mt-2 max-w-2xl text-[var(--muted)]">
        Regole, strategie, dati originali sulle lettere dell&apos;italiano e curiosità sul gioco: tutto quello che ti serve per
        giocare meglio alla parola del giorno.
      </p>
      <nav aria-label="Categorie" className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} href={`/blog/categoria/${c.slug}`} className="rounded-full border border-[var(--line)] px-3 py-1 text-sm font-semibold hover:bg-[var(--line)]">
            {c.name}
          </Link>
        ))}
      </nav>
      <BlogSearch posts={cards}>
        {CATEGORIES.map((c) => {
          const list = cards.filter((p) => p.category === c.slug);
          return (
            <section key={c.slug} aria-labelledby={`cat-${c.slug}`} className="mt-10">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h2 id={`cat-${c.slug}`} className="text-[length:var(--step-2)] font-bold">{c.name}</h2>
                <Link href={`/blog/categoria/${c.slug}`} className="text-sm font-semibold underline">Tutti gli articoli</Link>
              </div>
              <p className="-mt-2 mb-4 text-sm text-[var(--muted)]">{c.description}</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((p) => (
                  <div key={p.slug} className="relative">
                    <PostCard p={p} />
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </BlogSearch>
    </div>
  );
}
