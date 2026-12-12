import Link from "next/link";
import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { pageMeta } from "@/lib/seo/meta";
import { SITE, AUTHOR, DISCLAIMER } from "@/config/site";

export const metadata: Metadata = pageMeta({
  title: `Chi siamo, fonti e licenze | ${SITE.name}`,
  description: "Chi c'è dietro Parolì, come nascono gli elenchi di parole, da quali dizionari open source derivano e con quali licenze.",
  path: "/chi-siamo",
});

export default function AboutPage() {
  return (
    <InfoPage title="Chi siamo" crumb="Chi siamo" path="/chi-siamo">
      <p>
        <strong>{SITE.description}</strong> È gratuito, non richiede registrazione e funziona su telefono, tablet e computer.
      </p>
      <p>
        {SITE.name} è curato dalla <Link href={`/autore/${AUTHOR.slug}`}>{AUTHOR.name}</Link>. Oltre al gioco quotidiano
        pubblichiamo l&apos;<Link href="/archivio">archivio</Link> delle parole passate con definizione ed etimologia, una{" "}
        <Link href="/gioca-illimitato">modalità illimitata</Link>, il <Link href="/duello">Duello</Link> tra amici e un{" "}
        <Link href="/blog">blog</Link> con guide, strategie e dati sulla lingua italiana.
      </p>

      <h2>Come scegliamo le parole?</h2>
      <p>
        Le soluzioni del giorno sono circa 1.700 parole italiane comuni di cinque lettere: nomi, aggettivi e verbi all&apos;infinito
        o in forme molto usate, senza parole volgari, offensive o troppo rare. L&apos;ordine delle parole è stabilito in anticipo
        e nessuna soluzione si ripete finché l&apos;elenco non è esaurito. L&apos;elenco dei tentativi accettati è molto più
        ampio, così puoi provare anche plurali, femminili e forme verbali.
      </p>
      <p>
        Definizioni, esempi ed etimologie delle parole sono testi originali della redazione. I criteri sono descritti nella{" "}
        <Link href="/politica-editoriale">politica editoriale</Link>.
      </p>

      <h2>Fonti e licenze</h2>
      <ul>
        <li>
          <strong>Dizionario italiano per Hunspell</strong> (estensione linguistica italiana di Andrea Pescetti e altri autori),
          distribuito come pacchetto <code>dictionary-it</code> 2.0.0, licenza{" "}
          <a href="https://www.gnu.org/licenses/gpl-3.0.html" rel="noopener">GNU GPL 3.0</a>. Lo usiamo per stabilire quali
          parole sono valide: gli elenchi di parole derivati (<code>valid-it.json</code>, <code>answers-it.json</code> e
          collegati) sono quindi distribuiti con la stessa licenza GPL 3.0.
        </li>
        <li>
          <strong>an-array-of-italian-words</strong> 1.2.0, licenza MIT: usato per ordinare le parole per frequenza e scegliere
          quelle più comuni.
        </li>
        <li>
          <strong>Caratteri</strong>: Inter e Fraunces, licenza SIL Open Font License 1.1, serviti dal nostro dominio.
        </li>
        <li>
          <strong>Software</strong>: Next.js e React (licenza MIT).
        </li>
      </ul>
      <p>
        Le statistiche sulle lettere pubblicate nel blog sono calcolate da noi su questi elenchi; ogni articolo indica il metodo
        usato.
      </p>

      <h2>Marchi</h2>
      <p>{DISCLAIMER}</p>

      <h2>Contatti</h2>
      <p>
        Per segnalare un errore o proporre una parola scrivi a{" "}
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> o visita la pagina <Link href="/contatti">contatti</Link>.
      </p>
    </InfoPage>
  );
}
