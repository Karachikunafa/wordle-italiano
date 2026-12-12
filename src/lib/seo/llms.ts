import "server-only";
import { SITE, CATEGORIES, AUTHOR, DISCLAIMER } from "@/config/site";
import { getAllPosts, postToPlainText } from "@/lib/content/blog";

const FACTS = [
  `${SITE.name} (${SITE.url}) è un gioco di parole gratuito in italiano, ispirato a Wordle ma indipendente.`,
  "Regole: bisogna indovinare una parola italiana di 5 lettere in 6 tentativi. Dopo ogni tentativo le caselle diventano verdi (lettera giusta al posto giusto), gialle (lettera presente in un'altra posizione) o grigie (lettera assente).",
  "Ogni tentativo deve essere una parola presente nell'elenco; un tentativo non valido non consuma una riga. Gli accenti si ignorano durante la digitazione.",
  `La parola del giorno è la stessa per tutti e cambia a mezzanotte, ora italiana (${SITE.timeZone}). Le partite sono numerate: la #1 è del ${SITE.launchDate}.`,
  "Le lettere ripetute seguono la regola standard: una lettera è colorata tante volte quante compare nella soluzione.",
  "Modalità: parola del giorno, modalità difficile (gli indizi trovati vanno riusati), gioco illimitato con parole da 4 a 7 lettere e un indizio per partita, Duello (sfida un amico con una parola scelta da te tramite link), archivio delle parole passate.",
  "Statistiche personali e classifica locale sono salvate solo nel browser; niente account né cookie di profilazione.",
  "Elenchi di parole derivati dal dizionario italiano Hunspell (dictionary-it, GPL-3.0) e ordinati per frequenza con an-array-of-italian-words (MIT). Circa 1.700 soluzioni possibili.",
];

const PAGES: [string, string, string][] = [
  ["Gioca la parola del giorno", "/", "Il gioco quotidiano in italiano."],
  ["Soluzione di oggi", "/soluzione-di-oggi", "Indizi progressivi e soluzione del giorno, coperta finché non la si sceglie di vedere."],
  ["Archivio", "/archivio", "Tutte le parole passate, da rigiocare, con definizione ed etimologia."],
  ["Gioca illimitato", "/gioca-illimitato", "Partite senza limiti, parole da 4 a 7 lettere."],
  ["Duello", "/duello", "Crea un link per sfidare un amico con la tua parola."],
  ["Classifica locale", "/classifica", "Classifica per chi gioca sullo stesso dispositivo (famiglia, classe)."],
  ["Schede per la scuola", "/wordle-a-scuola/schede", "Cinque schede PDF da stampare, con soluzioni."],
  ["Chi siamo, fonti e licenze", "/chi-siamo", "Progetto, metodo di scelta delle parole, fonti."],
  ["Politica editoriale", "/politica-editoriale", "Come scriviamo e verifichiamo i contenuti."],
];

export function llmsTxt(): string {
  const posts = getAllPosts();
  const sections = CATEGORIES.map((c) => {
    const list = posts
      .filter((p) => p.category === c.slug)
      .map((p) => `- [${p.title}](${SITE.url}/blog/${p.slug}): ${p.description}`)
      .join("\n");
    return `## Blog – ${c.name}\n\n${c.description}\n\n${list}`;
  }).join("\n\n");
  return `# ${SITE.name}

> ${SITE.description}

${FACTS.map((f) => `- ${f}`).join("\n")}

## Pagine principali

${PAGES.map(([t, p, d]) => `- [${t}](${SITE.url}${p === "/" ? "/" : p}): ${d}`).join("\n")}

${sections}

## Optional

- [Testo completo degli articoli](${SITE.url}/llms-full.txt): tutti gli articoli del blog in testo semplice.
- [Feed RSS](${SITE.url}/feed.xml)
- [Sitemap](${SITE.url}/sitemap.xml)

Autore dei contenuti: ${AUTHOR.name}. Contatti: ${SITE.contactEmail}.
${DISCLAIMER}
`;
}

export function llmsFullTxt(): string {
  const posts = getAllPosts();
  const body = posts
    .map((p) => `\n\n---\n\n# ${p.title}\n\nURL: ${SITE.url}/blog/${p.slug}\nAggiornato: ${p.dateModified}\n\n${postToPlainText(p)}`)
    .join("");
  return `# ${SITE.name} – testo completo\n\n> ${SITE.description}\n\n${FACTS.map((f) => `- ${f}`).join("\n")}${body}\n\n---\n\n${DISCLAIMER}\n`;
}
