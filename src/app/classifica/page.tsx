import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { LeaderboardView } from "@/components/pages/LeaderboardView";
import { pageMeta } from "@/lib/seo/meta";
import { SITE } from "@/config/site";

export const metadata: Metadata = pageMeta({
  title: `Classifica di famiglia e di classe | ${SITE.name}`,
  description: "Una classifica locale per chi gioca sullo stesso dispositivo: punti, vittorie, serie e tempi, salvati solo nel tuo browser.",
  path: "/classifica",
});

export default function LeaderboardPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ name: "Classifica", href: "/classifica" }]} />
      <h1 className="text-[length:var(--step-3)] font-bold">Classifica locale</h1>
      <p className="mt-2 max-w-2xl text-[var(--muted)]">
        Giocate in famiglia o in classe sullo stesso computer o telefono? Ognuno sceglie il proprio nome prima di giocare la parola
        del giorno e i risultati finiscono qui. Nessun dato lascia il tuo browser.
      </p>
      <LeaderboardView />
    </div>
  );
}
