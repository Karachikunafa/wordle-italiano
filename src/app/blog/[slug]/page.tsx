import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Mdx } from "@/components/blog/Mdx";
import { PlayCta } from "@/components/blog/PlayCta";
import { PostCard } from "@/components/blog/PostCard";
import { Faq } from "@/components/ui/Faq";
import { JsonLd } from "@/components/seo/JsonLd";
import { AUTHOR, SITE } from "@/config/site";
import { categoryOf, getAllPosts, getPillar, getPost } from "@/lib/content/blog";
import { blogPostingSchema, howToSchema } from "@/lib/seo/schema";
import { pageMeta } from "@/lib/seo/meta";
import { formatItalianDate } from "@/lib/game/date";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) return {};
  return {
    ...pageMeta({
      title: p.metaTitle,
      description: p.description,
      path: `/blog/${p.slug}`,
      type: "article",
      image: `/blog/${p.slug}/opengraph-image`,
      publishedTime: p.datePublished,
      modifiedTime: p.dateModified,
    }),
    keywords: [p.primaryKeyword, ...p.secondaryKeywords],
    authors: [{ name: AUTHOR.name, url: `${SITE.url}/autore/${AUTHOR.slug}` }],
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) notFound();
  const cat = categoryOf(p.category);
  const pillar = getPillar(p.pillar);
  const related = p.related.map((s) => getPost(s)).filter((x): x is NonNullable<typeof x> => !!x);
  const toc = p.headings.filter((h) => h.depth === 2);

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <JsonLd
        data={[
          blogPostingSchema({
            slug: p.slug, title: p.title, description: p.description, datePublished: p.datePublished, dateModified: p.dateModified,
            keywords: [p.primaryKeyword, ...p.secondaryKeywords], section: cat.name, wordCount: p.wordCount,
          }),
          ...(p.howTo ? [howToSchema(p.howTo, `/blog/${p.slug}`)] : []),
        ]}
      />
      <Breadcrumbs
        items={[
          { name: "Blog", href: "/blog" },
          { name: cat.name, href: `/blog/categoria/${cat.slug}` },
          { name: p.title, href: `/blog/${p.slug}` },
        ]}
      />
      <header>
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--brand)]">{cat.name}</p>
        <h1 className="mt-1 text-[length:var(--step-3)] font-bold">{p.title}</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          di <Link href={`/autore/${AUTHOR.slug}`} className="font-semibold text-[var(--ink)] underline">{AUTHOR.name}</Link> ·{" "}
          Ultimo aggiornamento: <time dateTime={p.dateModified}>{formatItalianDate(p.dateModified)}</time> · {p.readingMinutes} min di lettura
        </p>
      </header>

      <section aria-label="In breve" className="mt-6 rounded-2xl bg-[color-mix(in_srgb,var(--brand)_9%,transparent)] p-5">
        <p>
          <strong>In breve:</strong> {p.inBreve}
        </p>
      </section>

      {p.tldr.length ? (
        <aside aria-labelledby="tldr" className="card mt-4 p-5">
          <h2 id="tldr" className="font-sans text-sm font-bold uppercase tracking-wide">TL;DR – I punti chiave</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.97rem]">
            {p.tldr.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </aside>
      ) : null}

      {toc.length > 2 ? (
        <nav aria-labelledby="toc" className="mt-4 rounded-2xl border border-[var(--line)] p-5">
          <h2 id="toc" className="font-sans text-sm font-bold uppercase tracking-wide">Indice</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-[0.95rem]">
            {toc.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`} className="hover:underline">{h.text}</a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}

      <div className="prose mt-8">
        <Mdx source={p.content} />
      </div>

      <PlayCta title="Gioca ora alla parola di oggi" text="Metti in pratica quello che hai letto: una parola, sei tentativi, uguale per tutti." />

      {pillar && pillar.slug !== p.slug ? (
        <p className="text-sm">
          Questo articolo fa parte della guida{" "}
          <Link href={`/blog/${pillar.slug}`} className="font-semibold underline">{pillar.title}</Link>.
        </p>
      ) : null}

      <div className="mt-10">
        <Faq items={p.faq} />
      </div>

      {related.length ? (
        <section aria-labelledby="correlati" className="mt-12">
          <h2 id="correlati" className="mb-4 text-[length:var(--step-2)] font-bold">Articoli correlati</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {related.map((r) => (
              <div key={r.slug} className="relative">
                <PostCard p={r} />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <aside aria-label="Autore" className="card mt-12 flex gap-4 p-5">
        <div aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[var(--brand)] font-display text-xl font-bold text-white">
          P
        </div>
        <div>
          <p className="font-bold">
            <Link href={`/autore/${AUTHOR.slug}`} className="hover:underline">{AUTHOR.name}</Link>
          </p>
          <p className="text-sm text-[var(--muted)]">{AUTHOR.shortBio}</p>
          <p className="mt-2 text-xs text-[var(--muted)]">
            Pubblicato il {formatItalianDate(p.datePublished)} · Ultimo aggiornamento il {formatItalianDate(p.dateModified)} ·{" "}
            <Link href="/politica-editoriale" className="underline">Politica editoriale</Link>
          </p>
        </div>
      </aside>
    </article>
  );
}
