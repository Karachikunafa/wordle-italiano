import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { DuelPlayer } from "@/components/pages/DuelPlayer";
import { pageMeta } from "@/lib/seo/meta";
import { SITE } from "@/config/site";

export const metadata: Metadata = pageMeta({
  title: `Duello: sfida un amico con la tua parola | ${SITE.name}`,
  description: "Scegli una parola da 4 a 7 lettere, crea un link e sfida un amico a indovinarla in sei tentativi. Gratis, senza registrazione.",
  path: "/duello",
});

export default function DuelPage() {
  return (
    <div className="mx-auto max-w-3xl px-2 py-4 sm:px-4">
      <div className="px-2">
        <Breadcrumbs items={[{ name: "Duello", href: "/duello" }]} />
        <h1 className="text-center text-[length:var(--step-2)] font-bold">Duello: sfida un amico</h1>
        <p className="mb-4 text-center text-sm text-[var(--muted)]">Scegli tu la parola, manda il link e scopri in quanti tentativi la indovina.</p>
      </div>
      <Suspense fallback={<p className="text-center text-[var(--muted)]">Caricamento…</p>}>
        <DuelPlayer />
      </Suspense>
      <section className="mx-auto mt-12 max-w-2xl space-y-3 px-2">
        <h2 className="text-[length:var(--step-2)] font-bold">Come funziona il Duello?</h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Scrivi una parola italiana da 4 a 7 lettere: deve essere nel nostro dizionario.</li>
          <li>Premi «Crea il link di sfida» e mandalo a chi vuoi, anche in chat.</li>
          <li>Il tuo amico gioca con le regole di sempre: sei tentativi e caselle colorate.</li>
        </ol>
        <p>
          La parola non compare in chiaro nel link, quindi nessuno la legge per sbaglio. Per allenarti da solo c&apos;è il{" "}
          <Link href="/gioca-illimitato" className="underline">Wordle illimitato</Link>.
        </p>
      </section>
    </div>
  );
}
