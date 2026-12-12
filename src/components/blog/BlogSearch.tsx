"use client";
import { useEffect, useMemo, useState } from "react";
import { PostCard, type CardPost } from "./PostCard";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Client-side search over article titles/descriptions; supports /blog?q=… */
export function BlogSearch({ posts, children }: { posts: (CardPost & { keywords: string })[]; children: React.ReactNode }) {
  const [q, setQ] = useState("");
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q");
    if (initial) setQ(initial);
  }, []);
  const results = useMemo(() => {
    const t = norm(q.trim());
    if (!t) return null;
    return posts.filter((p) => norm(`${p.title} ${p.description} ${p.keywords}`).includes(t));
  }, [q, posts]);

  return (
    <>
      <form role="search" className="mt-6" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="blog-q" className="sr-only">Cerca negli articoli</label>
        <input
          id="blog-q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cerca: strategie, accenti, lettere doppie…"
          className="w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3"
        />
      </form>
      {results ? (
        <section aria-live="polite" className="mt-6">
          <p className="mb-3 text-sm text-[var(--muted)]">
            {results.length ? `${results.length} risultati per «${q}»` : `Nessun articolo per «${q}».`}
          </p>
          <div className="relative grid gap-4 sm:grid-cols-2">
            {results.map((p) => (
              <div key={p.slug} className="relative">
                <PostCard p={p} />
              </div>
            ))}
          </div>
        </section>
      ) : (
        children
      )}
    </>
  );
}
