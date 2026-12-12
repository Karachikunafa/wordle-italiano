import Link from "next/link";
import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { pageMeta } from "@/lib/seo/meta";
import { SITE } from "@/config/site";

export const metadata: Metadata = pageMeta({
  title: `Politica editoriale | ${SITE.name}`,
  description: "Come scriviamo e verifichiamo articoli, definizioni e dati di Parolì: fonti, metodo, correzioni e uso di strumenti automatici.",
  path: "/politica-editoriale",
});

export default function EditorialPage() {
  return (
    <InfoPage title="Politica editoriale" crumb="Politica editoriale" path="/politica-editoriale" updated="1 novembre 2026">
      <p>
        <strong>In breve:</strong> pubblichiamo solo informazioni che possiamo verificare, citiamo le fonti, calcoliamo da soli i
        dati sulle parole e correggiamo gli errori in modo trasparente.
      </p>

      <h2>Che cosa pubblichiamo?</h2>
      <p>
        Guide al gioco, strategie, approfondimenti sulla lingua italiana e curiosità. Ogni articolo si apre con una risposta
        breve («In breve») e un riassunto per punti, poi approfondisce. Non pubblichiamo contenuti sponsorizzati.
      </p>

      <h2>Da dove vengono i dati?</h2>
      <p>
        Le percentuali e le classifiche di lettere che trovi nel blog sono calcolate dalla redazione sugli elenchi di parole
        del gioco, con script che fanno parte del codice del sito. Ogni articolo con numeri indica su quale elenco sono stati
        calcolati. Non riportiamo statistiche che non possiamo ricalcolare; quando citiamo fatti storici o studi, indichiamo la
        fonte.
      </p>

      <h2>Come nascono definizioni ed etimologie?</h2>
      <p>
        Sono testi originali, scritti per essere chiari anche a chi studia l&apos;italiano. Le etimologie seguono quelle
        riportate dai principali dizionari italiani; quando un&apos;origine è incerta lo diciamo.
      </p>

      <h2>Usiamo strumenti automatici?</h2>
      <p>
        Sì, come supporto. Gli elenchi di parole sono generati da script a partire da dizionari open source (vedi{" "}
        <Link href="/chi-siamo">fonti e licenze</Link>). Alcune bozze di testi e definizioni sono preparate con l&apos;aiuto di
        strumenti di intelligenza artificiale: prima della pubblicazione la redazione le rilegge, verifica i fatti e i numeri e
        ne risponde come per ogni altro contenuto.
      </p>

      <h2>Come correggiamo gli errori?</h2>
      <p>
        Se trovi un errore scrivi a <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>. Le correzioni sostanziali
        aggiornano la data di modifica dell&apos;articolo; le parole segnalate come inadatte vengono tolte dalle soluzioni
        future.
      </p>

      <h2>Indipendenza</h2>
      <p>
        {SITE.name} è un progetto indipendente. Non riceviamo compensi per citare prodotti o altri giochi: quando li nominiamo è
        solo perché sono utili al lettore.
      </p>
    </InfoPage>
  );
}
