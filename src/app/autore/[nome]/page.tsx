import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { PostCard } from "@/components/blog/PostCard";
import { getAllPosts } from "@/lib/content/blog";
import { personSchema } from "@/lib/seo/schema";
import { pageMeta } from "@/lib/seo/meta";
import { AUTHOR, SITE } from "@/config/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ nome: AUTHOR.slug }];
}

export async function generateMetadata({ params }: { params: Promise<{ nome: string }> }): Promise<Metadata> {
  const { nome } = await params;
  if (nome !== AUTHOR.slug) return {};
  return pageMeta({
    title: `${AUTHOR.name}: autore e articoli | ${SITE.name}`,
    description: AUTHOR.shortBio.slice(0, 155),
    path: `/autore/${AUTHOR.slug}`,
  });
}

export default async function AuthorPage({ params }: { params: Promise<{ nome: string }> }) {
  const { nome } = await params;
  if (nome !== AUTHOR.slug) notFound();
  const posts = getAllPosts().filter((p) => p.author === AUTHOR.slug);
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ name: AUTHOR.name, href: `/autore/${AUTHOR.slug}` }]} />
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-[var(--brand)] font-display text-2xl font-bold text-white">
          {AUTHOR.name[0]}
        </span>
        <div>
          <h1 className="text-[length:var(--step-3)] font-bold">{AUTHOR.name}</h1>
          <p className="text-[var(--muted)]">{AUTHOR.jobTitle}</p>
        </div>
      </div>
      <div className="prose mt-6">
        {AUTHOR.bio.map((p) => (
          <p key={p.slice(0, 20)}>{p}</p>
        ))}
        <p>
          Come lavoriamo: <Link href="/politica-editoriale">politica editoriale</Link> · <Link href="/chi-siamo">fonti e licenze</Link>
        </p>
      </div>
      <h2 className="mt-10 text-[length:var(--step-2)] font-bold">Articoli ({posts.length})</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {posts.map((p) => (
          <li key={p.slug}>
            <PostCard p={p} />
          </li>
        ))}
      </ul>
      <JsonLd data={personSchema()} />
    </div>
  );
}
