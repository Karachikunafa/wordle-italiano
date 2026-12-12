/**
 * Central project variables. Change them here and they propagate to every
 * page, JSON-LD block, OG image, llms.txt and the RSS feed.
 */
export const SITE = {
  /** Canonical origin: https, no www. All other hosts are 301-redirected here. */
  url: "https://wordle-italiano.it",
  domain: "wordle-italiano.it",
  /** Visible brand. Must NOT contain the word "Wordle" (trademark). */
  name: "Parolì",
  /** One-sentence entity description, reused everywhere for consistency (GEO). */
  description:
    "Parolì è un gioco di parole gratuito in italiano in cui hai sei tentativi per indovinare la parola di cinque lettere del giorno, uguale per tutti.",
  tagline: "La parola del giorno, in italiano.",
  homeTitle: "Parolì – Wordle in italiano gratis, la parola del giorno",
  locale: "it_IT",
  lang: "it",
  contactEmail: "info@wordle-italiano.it",
  /**
   * Data controller shown on /privacy (GDPR art. 13). REPLACE before launch with
   * the legal name and address of the person or company that runs the site.
   */
  controller: process.env.NEXT_PUBLIC_CONTROLLER ?? "il gestore del sito wordle-italiano.it",
  /** Fill with real profiles before launch; empty entries are filtered out of sameAs. */
  sameAs: [] as string[],
  /** Day #1 of the daily puzzle (Europe/Rome calendar date). */
  launchDate: "2026-11-01",
  timeZone: "Europe/Rome",
  themeColor: "#2E7D4F",
  /** Search-engine verification tokens (public by design: they appear in every page's <head>). Env vars override. */
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || "N21NR7hUQUEJax5-RGAkgH_YHkoCzx98UEoVhu2Ss_0",
    bing: process.env.NEXT_PUBLIC_BING_VERIFICATION ?? "",
  },
  /** Plausible (cookieless) analytics domain; empty disables the script. */
  plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "",
} as const;

/**
 * Author profile. REPLACE with the real author before launch: E-E-A-T requires
 * a real person. The slug drives /autore/[nome].
 */
export const AUTHOR = {
  slug: "redazione",
  name: "Redazione Parolì",
  jobTitle: "Redazione editoriale",
  shortBio:
    "La redazione di Parolì cura il gioco, gli elenchi di parole e gli articoli del blog, con una passione dichiarata per la lingua italiana e i giochi di parole.",
  bio: [
    "Dietro Parolì c'è una piccola redazione di appassionati di lingua italiana, enigmistica e giochi di parole. Ci occupiamo di selezionare le parole del giorno, scrivere le definizioni e pubblicare guide e analisi sul blog.",
    "Ogni parola che entra nell'elenco delle soluzioni viene controllata a mano: deve essere comune, adatta a tutte le età e scritta correttamente. Le definizioni sono originali e pensate per essere chiare anche per chi studia l'italiano.",
    "I dati che pubblichiamo (frequenza delle lettere, vocali, lettere doppie) sono calcolati direttamente sui nostri elenchi di parole, con una nota di metodo in ogni articolo.",
  ],
  sameAs: [] as string[],
} as const;

export const NAV = [
  { href: "/", label: "Gioca" },
  { href: "/soluzione-di-oggi", label: "Soluzione di oggi" },
  { href: "/archivio", label: "Archivio" },
  { href: "/blog", label: "Blog" },
  { href: "/blog/come-si-gioca", label: "Come si gioca" },
] as const;

export const CATEGORIES = [
  { slug: "guide", name: "Guide", pillar: "A", description: "Regole, modalità e funzioni del gioco spiegate passo per passo." },
  { slug: "strategie", name: "Strategie", pillar: "B", description: "Metodi, parole di partenza e ragionamenti per vincere in meno tentativi." },
  { slug: "lingua-italiana", name: "Lingua Italiana", pillar: "C", description: "Parole, lettere, accenti e curiosità sull'italiano, con dati originali." },
  { slug: "curiosita", name: "Curiosità", pillar: "D", description: "Storia, psicologia e usi del gioco di parole più famoso del web." },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const DISCLAIMER =
  "wordle-italiano.it è un progetto indipendente, non affiliato né approvato da The New York Times Company. Wordle è un marchio registrato del rispettivo proprietario.";
