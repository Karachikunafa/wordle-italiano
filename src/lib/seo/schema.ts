import { AUTHOR, SITE } from "@/config/site";

const abs = (path: string) => (path.startsWith("http") ? path : `${SITE.url}${path}`);
const sameAs = (list: readonly string[]) => (list.filter(Boolean).length ? list.filter(Boolean) : undefined);

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    logo: { "@type": "ImageObject", url: abs("/logo.png"), width: 512, height: 512 },
    email: SITE.contactEmail,
    sameAs: sameAs(SITE.sameAs),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    name: SITE.name,
    alternateName: "Wordle in italiano",
    url: SITE.url,
    inLanguage: "it-IT",
    description: SITE.description,
    publisher: { "@id": `${SITE.url}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE.url}/blog?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function gameSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["WebApplication", "VideoGame"],
    "@id": `${SITE.url}/#game`,
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    inLanguage: "it",
    applicationCategory: "GameApplication",
    genre: ["Gioco di parole", "Puzzle"],
    gamePlatform: "Web browser",
    operatingSystem: "Web",
    playMode: "SinglePlayer",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    publisher: { "@id": `${SITE.url}/#organization` },
  };
}

export type FaqItem = { q: string; a: string };

export function faqSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export type Crumb = { name: string; href: string };

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.href) })),
  };
}

export function personSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE.url}/autore/${AUTHOR.slug}#person`,
    name: AUTHOR.name,
    url: abs(`/autore/${AUTHOR.slug}`),
    jobTitle: AUTHOR.jobTitle,
    description: AUTHOR.shortBio,
    worksFor: { "@id": `${SITE.url}/#organization` },
    sameAs: sameAs(AUTHOR.sameAs),
  };
}

export function blogPostingSchema(p: {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  keywords: string[];
  section: string;
  wordCount: number;
}) {
  const url = abs(`/blog/${p.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: p.title,
    description: p.description,
    image: [abs(`/blog/${p.slug}/opengraph-image`)],
    datePublished: p.datePublished,
    dateModified: p.dateModified,
    inLanguage: "it-IT",
    keywords: p.keywords.join(", "),
    articleSection: p.section,
    wordCount: p.wordCount,
    author: { "@type": "Person", name: AUTHOR.name, url: abs(`/autore/${AUTHOR.slug}`) },
    publisher: { "@id": `${SITE.url}/#organization` },
  };
}

export function howToSchema(h: { name: string; steps: { name: string; text: string }[] }, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: h.name,
    inLanguage: "it-IT",
    url: abs(url),
    step: h.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text })),
  };
}

export function definedTermSchema(t: { word: string; definition: string; number: number; url: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    "@id": `${abs(t.url)}#term`,
    name: t.word,
    description: t.definition,
    inLanguage: "it",
    url: abs(t.url),
    inDefinedTermSet: {
      "@type": "DefinedTermSet",
      "@id": `${SITE.url}/archivio#parole`,
      name: `Parole del giorno di ${SITE.name}`,
      url: abs("/archivio"),
    },
  };
}
