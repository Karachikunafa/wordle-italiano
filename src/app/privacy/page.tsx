import Link from "next/link";
import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { pageMeta } from "@/lib/seo/meta";
import { SITE } from "@/config/site";

export const metadata: Metadata = pageMeta({
  title: `Informativa privacy | ${SITE.name}`,
  description: "Quali dati tratta Parolì, perché e per quanto tempo: niente account, niente profilazione, partite salvate solo nel tuo browser.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <InfoPage title="Informativa sulla privacy" crumb="Privacy" path="/privacy" updated="1 novembre 2026">
      <p>
        <strong>In breve:</strong> {SITE.name} non ha account, non usa cookie di profilazione e non vende dati. Le tue partite,
        statistiche e impostazioni restano nel tuo browser. Al server arrivano solo dati tecnici e risultati anonimi.
      </p>
      <p>
        Questa informativa è resa ai sensi degli articoli 13 e 14 del Regolamento (UE) 2016/679 («GDPR») a chi visita{" "}
        {SITE.domain}.
      </p>

      <h2>Chi è il titolare del trattamento?</h2>
      <p>
        Il titolare è {SITE.controller}, contattabile all&apos;indirizzo{" "}
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
      </p>

      <h2>Quali dati trattiamo e perché?</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Dati</th>
            <th scope="col">Finalità</th>
            <th scope="col">Base giuridica</th>
            <th scope="col">Conservazione</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Dati tecnici di navigazione (indirizzo IP, browser, pagina richiesta, data e ora) nei log del fornitore di hosting</td>
            <td>Far funzionare il sito, proteggerlo da abusi e attacchi</td>
            <td>Legittimo interesse (art. 6.1.f)</td>
            <td>Secondo i tempi tecnici del fornitore, di norma non oltre 30 giorni</td>
          </tr>
          <tr>
            <td>Risultato anonimo della partita del giorno (numero della parola e numero di tentativi, oppure «non indovinata»)</td>
            <td>Mostrare le statistiche della community</td>
            <td>Legittimo interesse (art. 6.1.f)</td>
            <td>Conserviamo solo contatori aggregati, senza IP né identificativi</td>
          </tr>
          <tr>
            <td>Statistiche di visita aggregate, se attive (Plausible Analytics, senza cookie)</td>
            <td>Capire quali pagine sono utili</td>
            <td>Legittimo interesse (art. 6.1.f)</td>
            <td>Solo dati aggregati e anonimi</td>
          </tr>
          <tr>
            <td>Indirizzo email e contenuto dei messaggi che ci invii</td>
            <td>Rispondere alle tue richieste</td>
            <td>Esecuzione di misure richieste dall&apos;interessato (art. 6.1.b)</td>
            <td>Il tempo necessario a gestire la richiesta, al massimo 24 mesi</td>
          </tr>
        </tbody>
      </table>

      <h2>Che cosa resta nel tuo browser?</h2>
      <p>
        Partite in corso, statistiche personali, impostazioni (tema, modalità difficile, suoni) e la{" "}
        <Link href="/classifica">classifica locale</Link> sono salvate nella memoria locale del browser (localStorage). Non le
        riceviamo e non le possiamo leggere. Puoi cancellarle in qualsiasi momento dalle impostazioni del browser; la classifica
        si può anche esportare o azzerare dalla sua pagina. I dettagli sono nella <Link href="/cookie">cookie policy</Link>.
      </p>

      <h2>A chi comunichiamo i dati?</h2>
      <p>
        Solo ai fornitori che ci servono per far funzionare il sito, nominati responsabili del trattamento: il fornitore di
        hosting e il servizio di database che conserva i contatori anonimi della community. Se le statistiche di visita sono
        attive, il fornitore è Plausible Insights OÜ (Unione europea). Alcuni fornitori possono trattare dati fuori dallo Spazio
        economico europeo: in quel caso il trasferimento avviene sulla base di decisioni di adeguatezza o di clausole
        contrattuali standard approvate dalla Commissione europea.
      </p>

      <h2>Quali sono i tuoi diritti?</h2>
      <p>
        Puoi chiedere accesso, rettifica, cancellazione e limitazione dei tuoi dati, opporti al trattamento basato sul
        legittimo interesse e chiedere la portabilità dei dati, scrivendo a{" "}
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>. Hai anche il diritto di proporre reclamo al{" "}
        <a href="https://www.garanteprivacy.it" rel="noopener">Garante per la protezione dei dati personali</a>.
      </p>

      <h2>Minori</h2>
      <p>
        Il gioco è adatto a tutte le età e non chiede dati personali. Se sei un insegnante, puoi usarlo in classe senza
        registrare gli studenti: la classifica locale usa solo soprannomi scelti da voi e resta sul dispositivo.
      </p>

      <h2>Modifiche</h2>
      <p>Se cambiamo questa informativa aggiorniamo la data in alto. Per le modifiche importanti lo segnaleremo sul sito.</p>
    </InfoPage>
  );
}
