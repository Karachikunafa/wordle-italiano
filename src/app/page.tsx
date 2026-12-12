import Link from "next/link";
import type { Metadata } from "next";
import { Game } from "@/components/game/Game";
import { Tiles } from "@/components/game/Tiles";
import { Faq } from "@/components/ui/Faq";
import { JsonLd } from "@/components/seo/JsonLd";
import { gameSchema, websiteSchema } from "@/lib/seo/schema";
import { pageMeta } from "@/lib/seo/meta";
import { SITE } from "@/config/site";
import { getAllPosts } from "@/lib/content/blog";

export const metadata: Metadata = pageMeta({
  title: SITE.homeTitle,
  description:
    "Gioca gratis a Wordle in italiano: indovina la parola del giorno di 5 lettere in 6 tentativi. Definizione, statistiche e archivio dopo ogni partita.",
  path: "/",
});

const FAQ = [
  {
    q: "Che cos'è Parolì?",
    a: "Parolì è un gioco di parole gratuito in italiano in cui hai sei tentativi per indovinare la parola di cinque lettere del giorno, uguale per tutti. È ispirato a Wordle ma è un progetto indipendente.",
  },
  {
    q: "A che ora cambia la parola del giorno?",
    a: "A mezzanotte, ora italiana (fuso Europe/Rome). La parola è la stessa per tutti i giocatori, ovunque si trovino.",
  },
  {
    q: "Come si scrivono le parole con l'accento?",
    a: "Senza accento: CITTÀ si digita CITTA. A fine partita vedi la grafia corretta, con l'accento al suo posto.",
  },
  {
    q: "Posso giocare più di una parola al giorno?",
    a: "Sì: nella modalità illimitata puoi giocare quante parole vuoi, anche da 4, 6 o 7 lettere, e nell'archivio puoi rigiocare le parole dei giorni passati.",
  },
  {
    q: "Parolì è gratis? Serve registrarsi?",
    a: "È completamente gratuito e non serve alcun account. Statistiche e progressi restano salvati nel tuo browser.",
  },
  {
    q: "Cosa sono le statistiche della community?",
    a: "Sono dati aggregati e anonimi su ogni parola del giorno, come la media dei tentativi e la percentuale di giocatori che l'hanno risolta. Non raccogliamo dati personali.",
  },
  {
    q: "Come sfido un amico?",
    a: "Nella pagina Duello scegli una parola, ottieni un link e lo mandi a chi vuoi: il tuo amico dovrà indovinarla in sei tentativi.",
  },
  {
    q: "Funziona anche per chi è daltonico?",
    a: "Sì: nelle impostazioni puoi attivare l'alto contrasto (arancione e blu). Inoltre ogni casella ha un segno grafico oltre al colore.",
  },
];

export default function HomePage() {
  const pillars = getAllPosts().filter((p) => p.isPillar);
  return (
    <>
      <JsonLd data={[websiteSchema(), gameSchema()]} />
      <section aria-labelledby="h1" className="mx-auto max-w-xl px-4 pt-2 pb-4 sm:pt-4">
        <div className="mb-2 text-center sm:mb-3">
          <h1 id="h1" className="text-[1.15rem] font-bold leading-tight sm:text-2xl">
            Wordle in Italiano – Indovina la parola del giorno
          </h1>
          <p className="truncate text-[0.8rem] text-[var(--muted)] sm:text-sm">Sei tentativi, cinque lettere, una parola nuova ogni mezzanotte.</p>
        </div>
        <Game mode="daily" />
      </section>

      <div className="mx-auto max-w-3xl space-y-14 px-4 pt-10">
        <section aria-labelledby="cosa">
          <h2 id="cosa" className="text-[length:var(--step-2)] font-bold">Cos&apos;è {SITE.name}?</h2>
          <p className="mt-3">
            <strong>{SITE.name} è un gioco di parole gratuito in italiano</strong> in cui hai sei tentativi per indovinare la parola di
            cinque lettere del giorno, uguale per tutti. È il modo più semplice per giocare a Wordle in italiano: nessuna app, nessuna
            registrazione, solo una parola nuova ogni mezzanotte (ora italiana).
          </p>
          <p className="mt-3">
            Le soluzioni sono circa 1.700 parole comuni e adatte a tutti, scelte a mano; come tentativi sono accettate oltre 6.000 forme
            italiane di cinque lettere, ricavate da un dizionario open source.
          </p>
        </section>

        <section aria-labelledby="come">
          <h2 id="come" className="text-[length:var(--step-2)] font-bold">Come si gioca</h2>
          <ol className="mt-4 grid gap-4 sm:grid-cols-3">
            <li className="card p-4">
              <p className="font-bold">1. Scrivi una parola</p>
              <p className="text-sm text-[var(--muted)]">Una parola italiana valida di 5 lettere, senza accenti. Premi Invio.</p>
              <Tiles word="CARTE" states="caaaa" />
              <p className="text-sm">Verde: lettera giusta al posto giusto.</p>
            </li>
            <li className="card p-4">
              <p className="font-bold">2. Leggi i colori</p>
              <p className="text-sm text-[var(--muted)]">Ogni casella ti dà un indizio sulla soluzione.</p>
              <Tiles word="PIANO" states="apaaa" />
              <p className="text-sm">Ambra: la lettera c&apos;è, ma in un&apos;altra posizione.</p>
            </li>
            <li className="card p-4">
              <p className="font-bold">3. Restringi il campo</p>
              <p className="text-sm text-[var(--muted)]">Usa gli indizi e indovina entro 6 tentativi.</p>
              <Tiles word="LUNGO" states="aaaaa" />
              <p className="text-sm">Grigio: la lettera non c&apos;è.</p>
            </li>
          </ol>
          <p className="mt-4 text-sm">
            Regole complete, lettere doppie ed esempi: leggi la guida{" "}
            <Link href="/blog/come-si-gioca" className="font-semibold underline">come si gioca a Wordle</Link>.
          </p>
        </section>

        <section aria-labelledby="perche">
          <h2 id="perche" className="text-[length:var(--step-2)] font-bold">Perché giocare ogni giorno</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li><strong>Bastano cinque minuti</strong>: una sola parola al giorno, perfetta per il caffè del mattino.</li>
            <li><strong>Impari parole nuove</strong>: dopo ogni partita leggi definizione, esempio ed etimologia.</li>
            <li><strong>Fai crescere la tua serie</strong>: le statistiche tengono traccia di vittorie e tentativi.</li>
            <li><strong>Ne parli con gli altri</strong>: la parola è la stessa per tutti e il risultato si condivide senza spoiler.</li>
          </ul>
        </section>

        <section aria-labelledby="novita">
          <h2 id="novita" className="text-[length:var(--step-2)] font-bold">Novità rispetto agli altri giochi di parole</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              ["Definizione ed etimologia", "Ogni parola del giorno arriva con significato, frase d'esempio ed etimologia quando è affidabile."],
              ["Statistiche della community", "Scopri quanti l'hanno risolta e in quanti tentativi, con dati anonimi e aggregati."],
              ["Archivio indicizzato", "Ogni parola passata ha la sua pagina: rileggila o rigiocala quando vuoi."],
              ["4, 6 e 7 lettere", "La modalità illimitata ti allena anche con parole più corte o più lunghe, con un suggerimento a partita."],
              ["Duello", "Scegli una parola e sfida un amico con un semplice link."],
              ["Classifica locale e schede per la scuola", "Più giocatori sullo stesso dispositivo, e schede PDF stampabili per la classe."],
            ].map(([t, d]) => (
              <div key={t} className="card p-4">
                <h3 className="font-sans text-base font-bold">{t}</h3>
                <p className="text-sm text-[var(--muted)]">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <Link href="/gioca-illimitato" className="rounded-xl border border-[var(--line)] px-3 py-2 font-semibold">Modalità illimitata</Link>
            <Link href="/duello" className="rounded-xl border border-[var(--line)] px-3 py-2 font-semibold">Duello</Link>
            <Link href="/archivio" className="rounded-xl border border-[var(--line)] px-3 py-2 font-semibold">Archivio</Link>
            <Link href="/wordle-a-scuola/schede" className="rounded-xl border border-[var(--line)] px-3 py-2 font-semibold">Schede per la scuola</Link>
          </div>
        </section>

        <Faq items={FAQ} />

        <section aria-labelledby="guide">
          <h2 id="guide" className="text-[length:var(--step-2)] font-bold">Le nostre guide</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {pillars.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="card block p-4 transition-transform hover:-translate-y-0.5">
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--brand)]">Guida</p>
                <h3 className="mt-1 font-sans text-base font-bold">{p.title}</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">{p.description}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
