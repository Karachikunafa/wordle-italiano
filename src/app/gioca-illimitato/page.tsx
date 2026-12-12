import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PracticePlayer } from "@/components/pages/PracticePlayer";
import { Faq } from "@/components/ui/Faq";
import { pageMeta } from "@/lib/seo/meta";
import { SITE } from "@/config/site";

export const metadata: Metadata = pageMeta({
  title: `Wordle illimitato in italiano: gioca senza limiti | ${SITE.name}`,
  description: "Wordle illimitato in italiano: parole nuove a ogni partita, da 4 a 7 lettere, con modalità difficile e un indizio per partita.",
  path: "/gioca-illimitato",
});

const FAQ = [
  { q: "Quante partite posso fare in modalità illimitata?", a: "Tutte quelle che vuoi: a fine partita premi «Nuova parola» e ne parte subito un'altra. Le partite di pratica non toccano le statistiche della parola del giorno." },
  { q: "Posso giocare con parole di 4, 6 o 7 lettere?", a: "Sì. Scegli la lunghezza sopra la griglia: le regole restano le stesse, cambiano solo il numero di caselle e il dizionario usato." },
  { q: "Come funziona l'indizio?", a: "In pratica hai un indizio per partita: rivela una lettera nella posizione giusta, scelta tra quelle che non hai ancora trovato." },
  { q: "La modalità difficile vale anche qui?", a: "Sì. Se la attivi nelle impostazioni prima di iniziare, ogni tentativo deve riusare le lettere verdi e gialle già scoperte." },
];

export default function UnlimitedPage() {
  return (
    <div className="mx-auto max-w-3xl px-2 py-4 sm:px-4">
      <div className="px-2">
        <Breadcrumbs items={[{ name: "Gioca illimitato", href: "/gioca-illimitato" }]} />
        <h1 className="text-center text-[length:var(--step-2)] font-bold">Wordle illimitato in italiano</h1>
        <p className="mb-3 text-center text-sm text-[var(--muted)]">Parole nuove a ogni partita, senza aspettare domani.</p>
      </div>
      <PracticePlayer />
      <section className="mx-auto mt-12 max-w-2xl space-y-3 px-2">
        <h2 className="text-[length:var(--step-2)] font-bold">Che cos&apos;è il Wordle illimitato?</h2>
        <p>
          È la modalità di allenamento di {SITE.name}: le regole sono quelle della{" "}
          <Link href="/" className="underline">parola del giorno</Link> (sei tentativi, caselle verdi, gialle e grigie), ma puoi
          giocare quante partite vuoi. Le parole di 5 lettere vengono da un elenco diverso da quello quotidiano, così non ti rovini
          le soluzioni dei prossimi giorni.
        </p>
        <p>
          È il modo migliore per provare le <Link href="/blog/migliori-parole-di-partenza" className="underline">parole di partenza</Link>{" "}
          o allenarti alla <Link href="/blog/modalita-difficile" className="underline">modalità difficile</Link>. Vuoi sfidare un
          amico con una parola scelta da te? Prova il <Link href="/duello" className="underline">Duello</Link>.
        </p>
      </section>
      <div className="mx-auto mt-10 max-w-2xl px-2">
        <Faq items={FAQ} />
      </div>
    </div>
  );
}
