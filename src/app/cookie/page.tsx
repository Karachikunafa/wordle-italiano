import Link from "next/link";
import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { pageMeta } from "@/lib/seo/meta";
import { SITE } from "@/config/site";

export const metadata: Metadata = pageMeta({
  title: `Cookie policy | ${SITE.name}`,
  description: "Parolì non usa cookie di profilazione né di terze parti: solo memoria locale tecnica per salvare partite e impostazioni.",
  path: "/cookie",
});

const KEYS = [
  ["paroli:settings", "Impostazioni: tema, contrasto elevato, modalità difficile, suoni, vibrazione, tastiera"],
  ["paroli:stats", "Le tue statistiche: partite, vittorie, serie, distribuzione dei tentativi"],
  ["paroli:game:…", "Partite in corso o concluse (parola del giorno, archivio, pratica, Duello), per riprenderle"],
  ["paroli:leaderboard", "Classifica locale: soprannomi e risultati dei giocatori su questo dispositivo"],
  ["paroli:tutorial", "Ricorda che hai già visto il tutorial iniziale"],
  ["paroli:community:…", "Evita di inviare due volte lo stesso risultato anonimo"],
  ["paroli:practice-length", "Lunghezza scelta per la modalità illimitata"],
];

export default function CookiePage() {
  return (
    <InfoPage title="Cookie policy" crumb="Cookie" path="/cookie" updated="1 novembre 2026">
      <p>
        <strong>In breve:</strong> {SITE.name} non installa cookie di profilazione, pubblicitari o di terze parti. Per questo
        non vedi un banner dei cookie: usiamo solo strumenti tecnici, per i quali la legge non richiede il consenso.
      </p>

      <h2>Che cosa salviamo sul tuo dispositivo?</h2>
      <p>
        Usiamo la memoria locale del browser (localStorage), che funziona come un cookie tecnico ma non viene mai inviata al
        server. Ecco le voci che puoi trovare:
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Nome</th>
            <th scope="col">A cosa serve</th>
          </tr>
        </thead>
        <tbody>
          {KEYS.map(([k, v]) => (
            <tr key={k}>
              <td><code>{k}</code></td>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Restano finché non le cancelli dalle impostazioni del browser (voce «dati dei siti» o «archiviazione»).</p>

      <h2>E le statistiche di visita?</h2>
      <p>
        Se attive, usiamo Plausible Analytics, che non usa cookie, non raccoglie dati personali e non segue gli utenti tra siti
        diversi. Il Garante considera questi strumenti, se configurati così, equivalenti ai cookie tecnici.
      </p>

      <h2>Link verso altri siti</h2>
      <p>
        Se segui un link verso un sito esterno, valgono le sue regole sui cookie. Per tutti gli altri dettagli leggi
        l&apos;<Link href="/privacy">informativa privacy</Link>.
      </p>
    </InfoPage>
  );
}
