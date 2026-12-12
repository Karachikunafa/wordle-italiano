import Link from "next/link";
import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { pageMeta } from "@/lib/seo/meta";
import { SITE } from "@/config/site";

export const metadata: Metadata = pageMeta({
  title: `Contatti | ${SITE.name}`,
  description: "Scrivi alla redazione di Parolì per segnalare un errore, proporre una parola, chiedere informazioni sulle schede o sulla privacy.",
  path: "/contatti",
});

export default function ContactPage() {
  return (
    <InfoPage title="Contatti" crumb="Contatti" path="/contatti">
      <p>
        Il modo più rapido per contattarci è l&apos;email: <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
        Rispondiamo di solito entro qualche giorno lavorativo.
      </p>
      <h2>Per che cosa puoi scriverci?</h2>
      <ul>
        <li>segnalare una parola sbagliata, inadatta o una definizione da correggere;</li>
        <li>proporre parole o idee per nuove modalità di gioco;</li>
        <li>chiedere informazioni sulle <Link href="/wordle-a-scuola/schede">schede per la scuola</Link>;</li>
        <li>esercitare i tuoi diritti sui dati personali (vedi l&apos;<Link href="/privacy">informativa privacy</Link>).</li>
      </ul>
      <p>
        Per favore non chiederci la soluzione di oggi: la trovi, con gli indizi, nella pagina{" "}
        <Link href="/soluzione-di-oggi">soluzione di oggi</Link>.
      </p>
    </InfoPage>
  );
}
