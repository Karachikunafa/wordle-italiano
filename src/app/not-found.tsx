import Link from "next/link";
import type { Metadata } from "next";
import { Tiles } from "@/components/game/Tiles";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: `Pagina non trovata | ${SITE.name}`,
  description: "La pagina che cerchi non esiste o è stata spostata.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="flex justify-center">
        <Tiles word="ERRORE" states="aaaaaa" />
      </div>
      <h1 className="mt-6 text-[length:var(--step-3)] font-bold">Pagina non trovata</h1>
      <p className="mt-2 text-[var(--muted)]">
        Questa parola non è nell&apos;elenco… e nemmeno questa pagina. Forse il link è sbagliato o la pagina è stata spostata.
      </p>
      <nav aria-label="Pagine utili" className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-xl bg-[var(--brand)] px-4 py-2 font-semibold text-white">Gioca la parola di oggi</Link>
        <Link href="/archivio" className="rounded-xl border border-[var(--line)] px-4 py-2 font-semibold">Archivio</Link>
        <Link href="/blog" className="rounded-xl border border-[var(--line)] px-4 py-2 font-semibold">Blog</Link>
      </nav>
    </div>
  );
}
