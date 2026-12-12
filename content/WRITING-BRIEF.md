# Brief for blog articles (Parolì – wordle-italiano.it)

Read first: `content/keyword-map.md` (slugs, primary keywords, internal links) and, for any number, `data/stats/letter-stats.md` (our ORIGINAL statistics). Never invent numbers, studies, quotes or sources.

## Facts about the site (use these, never contradict them)
- Brand: **Parolì** (never write "Wordle" as our brand; "Wordle" may appear descriptively: "un gioco ispirato a Wordle", "Wordle in italiano").
- Definitional sentence (reuse verbatim at least once in pillar articles): "Parolì è un gioco di parole gratuito in italiano in cui hai sei tentativi per indovinare la parola di cinque lettere del giorno, uguale per tutti."
- The daily word changes at midnight Italian time (Europe/Rome), it is the same for everyone, each puzzle has a number (#1, #2…).
- Colours: verde = lettera giusta al posto giusto; giallo/ambra = lettera presente ma in un'altra posizione; grigio = lettera assente. High-contrast mode uses arancione + blu.
- Repeated letters: standard two-pass logic (greens first, then yellows only for remaining copies; extra copies are grey).
- Accents: you type without accents; answers are stored without accents (CITTÀ is typed CITTA); the end-of-game window shows the correct accented spelling.
- Modes: Giornaliera; Illimitata/Pratica (`/gioca-illimitato`, random words, 4/5/6/7 letters, one hint per game revealing a letter); Modalità difficile (revealed hints must be reused; shared result gets an asterisk *); Duello (`/duello`: you choose a word and send a link to a friend); Archivio (`/archivio`, replay past daily words); one page per past word `/parola/[numero]` with definition, example, etymology and community stats.
- After each game: Italian definition, example sentence and etymology (when reliable) of the word; countdown to the next word; personal statistics (partite giocate, % vittorie, serie attuale, serie massima, distribuzione dei tentativi); anonymous aggregate community statistics (average attempts and % solved, no personal data); "Condividi" copies an emoji grid like "Parolì #123 4/6"; local leaderboard (Classifica) saved only in the browser, with nicknames for people sharing the same device.
- Settings: modalità difficile, tema scuro, modalità alto contrasto, suoni (off by default), vibrazione, tastiera su schermo.
- Word lists: the solutions are ~1,700 common, family-friendly 5-letter words chosen by hand; accepted guesses ~6,000 forms generated from the open-source Hunspell Italian dictionary *dictionary-it* (GPL-3.0); commonness ranked with the open-source frequency list *an-array-of-italian-words* (MIT).
- Printable worksheets for teachers: `/wordle-a-scuola/schede` (PDF).
- Author: "Redazione Parolì" (author box is added automatically, do not write it).

## Known external facts you MAY use (verified)
- Wordle was created by Josh Wardle, a software engineer living in Brooklyn, originally for his partner Palak Shah; it was released to the public in October 2021.
- The emoji-grid sharing was added in December 2021, inspired by players who were sharing results manually.
- The New York Times Company bought Wordle in January 2022 for an amount described as "in the low seven figures".
- Earlier games with the same core mechanic: the pen-and-paper game *Jotto* (1955), the board game *Mastermind* (1970, with colours instead of letters), and the TV game show *Lingo* (USA, from 1987).
- Italian fan versions appeared in early 2022, e.g. "Parole" by Pietro Peterlongo (pietroppeter). Mention competitors neutrally and only if useful (article 17).
- Anything else: only if you are certain; otherwise leave it out or say evidence is limited.

## File format
Path: `content/blog/<slug>.mdx`. Frontmatter (YAML) exactly like this:

```yaml
---
title: "Come si gioca a Wordle in italiano: regole complete ed esempi"   # = H1, contains the primary keyword
metaTitle: "Come si gioca a Wordle: regole ed esempi | Parolì"            # ≤ 60 characters
description: "…"                                                          # ≤ 155 characters, contains the keyword
slug: "come-si-gioca"
primaryKeyword: "come si gioca a wordle"
secondaryKeywords: ["regole wordle", "colori wordle"]
pillar: "A"                     # A Guide, B Strategie, C Lingua Italiana, D Curiosità
category: "guide"               # guide | strategie | lingua-italiana | curiosita
isPillar: true                  # only for the 4 pillar articles
author: "redazione"
datePublished: "2026-12-10"
dateModified: "2026-12-12"
readingMinutes: 8
featuredImageAlt: "…"           # Italian alt text for the auto-generated cover image
inBreve: "2–3 sentences that directly answer the search intent. Must contain the primary keyword."
tldr:
  - "3–5 bullet takeaways"
faq:
  - q: "Real question users ask?"
    a: "Direct 1–3 sentence answer."
related: ["slug-a", "slug-b", "slug-c"]   # 2–4 slugs from the keyword map
howTo:                          # OPTIONAL, only for step-by-step guides (generates HowTo schema)
  name: "…"
  steps:
    - name: "…"
      text: "…"
---
```

The page template ALREADY renders: H1 (from title), "In breve", TL;DR box, table of contents (from your H2s), the final "Gioca ora" CTA, the FAQ (from frontmatter — do NOT repeat the FAQ in the body), related articles, author box and "Ultimo aggiornamento". So the MDX body contains only the article sections.

## Body rules
- Start directly with the first `## H2`. No H1 in the body. 1,200–2,200 words of body depending on intent, no filler.
- H2s phrased as real questions users ask ("Quante lettere ha la parola?"); the FIRST sentence under each H2 answers it directly.
- Primary keyword: in the title, in `inBreve` (first 100 words), in exactly one H2, in metaTitle and slug. No stuffing.
- Short paragraphs (≤ 3 sentences), bullets, at least one table or numbered list (GFM markdown tables work).
- Second person singular ("tu"), warm and expert, natural native Italian. Use Italian typographic apostrophes in normal text (l'italiano) — straight ' is fine.
- Internal links with descriptive anchors: at least one link to the game `/` (e.g. "[gioca alla parola di oggi](/)"), one to the article's pillar (unless it IS the pillar), and 2–4 related articles from the keyword map (`/blog/<slug>`). Other site pages are allowed: `/gioca-illimitato`, `/duello`, `/archivio`, `/soluzione-di-oggi`, `/wordle-a-scuola/schede`, `/chi-siamo`.
- Don't target another article's primary keyword: cover overlapping subtopics in 1–2 sentences and link to the owner.
- Data articles: include a short "Nota di metodo" section saying the figures were computed by us on our word lists (name the lists and the date 12 dicembre 2026), with the numbers copied exactly from `data/stats/letter-stats.md`.

## MDX components you can use (no imports needed)
- `<Tiles word="CARTE" states="cpaaa" />` — example row of tiles: c = verde (giusta), p = gialla (presente), a = grigia (assente). Word must have the same number of letters as states. Use real words.
- `<Callout title="Consiglio">Text</Callout>` — highlighted note.
- `<PlayCta />` — inline "Gioca ora" box (use at most once mid-article; the final one is automatic).
Do not use any other JSX. Escape `<` and `{` in text (write "meno di" instead of "<").
