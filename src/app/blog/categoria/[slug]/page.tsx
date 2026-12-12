import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PostCard } from "@/components/blog/PostCard";
import { CATEGORIES, SITE } from "@/config/site";
import { getAllPosts } from "@/lib/content/blog";
import { pageMeta } from "@/lib/seo/meta";

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

const TITLES: Record<string, string> = {
  guide: "Guide al gioco: regole, modalità e funzioni",
  strategie: "Strategie per indovinare in meno tentativi",
  "lingua-italiana": "Lingua italiana: parole, lettere e accenti",
  curiosita: "Curiosità: storia, psicologia e giochi di parole",
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = CATEGORIES.find((x) => x.slug === slug);
  if (!c) return {};
  return pageMeta({ title: `${TITLES[slug]} | ${SITE.name}`, description: `${c.description} Articoli della categoria ${c.name} del blog di ${SITE.name}.`, path: `/blog/categoria/${slug}` });
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = CATEGORIES.find((x) => x.slug === slug);
  if (!c) notFound();
  const posts = getAllPosts().filter((p) => p.category === slug);
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ name: "Blog", href: "/blog" }, { name: c.name, href: `/blog/categoria/${slug}` }]} />
      <h1 className="text-[length:var(--step-3)] font-bold">{TITLES[slug]}</h1>
      <p className="mt-2 max-w-2xl text-[var(--muted)]">{c.description}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <div key={p.slug} className="relative">
            <PostCard p={p} />
          </div>
        ))}
      </div>
    </div>
  );
}
