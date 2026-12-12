import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SolutionReveal } from "@/components/game/SolutionReveal";
import { Faq } from "@/components/ui/Faq";
import { pageMeta } from "@/lib/seo/meta";
import { SITE } from "@/config/site";

export const metadata: Metadata = pageMeta({
  title: `Soluzione Wordle italiano oggi: indizi e parola | ${SITE.name}`,
  description: "La soluzione di oggi del Wordle italiano, con indizi progressivi prima dello spoiler: prima lettera, vocali e definizione.",
  path: "/soluzione-di-oggi",
});

const FAQ = [
  { q: "Quando cambia la soluzione di oggi?", a: "Ogni giorno a mezzanotte, ora italiana. Questa pagina si aggiorna da sola: non serve ricaricarla il giorno dopo." },
  { q: "Gli indizi rovinano la partita?", a: "Sono pensati per aiutarti un passo alla volta: prima la lettera iniziale, poi il numero di vocali, poi la definizione. La parola resta coperta finché non scegli di vederla." },
  { q: "Dove trovo le soluzioni dei giorni passati?", a: "Nell'archivio: ogni parola passata ha una pagina con definizione, esempio, etimologia e statistiche della community." },
  { q: "La soluzione è la stessa per tutti?", a: "Sì, la parola del giorno è identica per tutti i giocatori, in Italia e all'estero." },
];

export default function SolutionPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ name: "Soluzione di oggi", href: "/soluzione-di-oggi" }]} />
      <h1 className="text-[length:var(--step-3)] font-bold">Soluzione Wordle italiano di oggi: indizi e parola del giorno</h1>
      <p className="mt-3">
        <strong>In breve:</strong> qui trovi la soluzione di oggi di {SITE.name}, il Wordle in italiano. Prima di vederla puoi usare
        tre indizi progressivi; la parola resta coperta finché non la sveli tu.
      </p>
      <SolutionReveal />
      <section className="mt-10 space-y-3">
        <h2 className="text-[length:var(--step-2)] font-bold">Come usare gli indizi senza rovinarti la partita?</h2>
        <p>
          Apri un indizio alla volta e torna al gioco dopo ognuno. Spesso la lettera iniziale basta a sbloccarti; il numero di vocali
          ti aiuta a scartare le parole sbagliate; la definizione è l&apos;ultimo aiuto prima della soluzione.
        </p>
        <p>
          Se ti blocchi spesso, leggi le nostre <Link href="/blog/strategie-per-vincere" className="underline">strategie per vincere</Link>{" "}
          e la guida alle <Link href="/blog/migliori-parole-di-partenza" className="underline">migliori parole di partenza</Link>.
        </p>
      </section>
      <div className="mt-10">
        <Faq items={FAQ} />
      </div>
    </div>
  );
}
