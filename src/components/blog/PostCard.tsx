import Link from "next/link";
import { CATEGORIES } from "@/config/site";
import { formatItalianDate } from "@/lib/game/date";

export type CardPost = {
  slug: string;
  title: string;
  description: string;
  category: string;
  isPillar: boolean;
  dateModified: string;
  readingMinutes: number;
};

export function PostCard({ p }: { p: CardPost }) {
  const cat = CATEGORIES.find((c) => c.slug === p.category);
  return (
    <article className="card flex h-full flex-col p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-[var(--brand)]">
        {cat?.name}
        {p.isPillar ? " · Guida principale" : ""}
      </p>
      <h3 className="mt-1.5 font-sans text-lg font-bold leading-snug">
        <Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0 hover:underline [position:static]">
          {p.title}
        </Link>
      </h3>
      <p className="mt-2 flex-1 text-sm text-[var(--muted)]">{p.description}</p>
      <p className="mt-3 text-xs text-[var(--muted)]">
        Aggiornato il {formatItalianDate(p.dateModified)} · {p.readingMinutes} min di lettura
      </p>
    </article>
  );
}
