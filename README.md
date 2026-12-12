# Parolì – wordle-italiano.it

Gioco quotidiano di parole in italiano (5 lettere, 6 tentativi) con blog di 20 articoli, archivio, modalità illimitata,
Duello e classifica locale. Next.js (App Router) + TypeScript + Tailwind, generazione statica.

> Il marchio visibile è **Parolì**: il nome «Wordle» compare solo nei testi descrittivi e nel dominio, mai come brand.
> Il disclaimer sul marchio è nel footer di ogni pagina.

## Requisiti

- Node.js 20 o superiore (consigliato 22)
- npm

## Avvio rapido

```bash
npm install
npm run dev          # http://localhost:3000
```

Build di produzione e verifica:

```bash
npm run build
npm start            # in un altro terminale:
npm run check        # JSON-LD, link interni, title/description/canonical/hreflang
npm test             # test unitari (punteggio, lettere ripetute, scelta della parola del giorno)
```

## Variabili d'ambiente

Copia in `.env.local` (sviluppo) o nelle impostazioni del provider (produzione). Nessuna è obbligatoria per avviare il sito.

| Variabile | A cosa serve |
| --- | --- |
| `PUZZLE_SEED` | **Impostala in produzione** con una stringa segreta e lunga. Determina l'ordine delle parole del giorno: chi la conosce può calcolare le soluzioni future. Non cambiarla dopo il lancio, o cambiano tutte le parole (anche quelle dell'archivio). |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Database Redis REST (Vercel KV / Upstash) per le statistiche anonime della community. In alternativa `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`. Senza, i contatori restano in memoria (si azzerano a ogni riavvio). |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Token di verifica di Google Search Console (meta tag). |
| `NEXT_PUBLIC_BING_VERIFICATION` | Token di verifica di Bing Webmaster Tools. |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Dominio su Plausible (es. `wordle-italiano.it`). Vuoto = nessuno script di analytics. |
| `NEXT_PUBLIC_CONTROLLER` | Titolare del trattamento mostrato in `/privacy` (nome o ragione sociale e indirizzo). |
| `INDEXNOW_KEY` | Facoltativa: chiave IndexNow alternativa a quella in `public/`. |

## Prima del lancio: da personalizzare

1. **Autore reale** in `src/config/site.ts` (`AUTHOR`): nome, ruolo, biografia, profili `sameAs`. Per l'E-E-A-T serve una persona reale.
2. **Titolare del trattamento**: `NEXT_PUBLIC_CONTROLLER` (o `SITE.controller`).
3. **Data di lancio**: `SITE.launchDate` è il giorno della partita #1 (ora di Roma). Impostala al giorno del lancio.
4. **`PUZZLE_SEED`** segreto (vedi sopra).
5. **Profili social** in `SITE.sameAs`.
6. **Revisione dei testi**: la politica editoriale dichiara che le bozze preparate con strumenti di IA sono rilette dalla
   redazione. Rileggi articoli e definizioni prima di pubblicare.
7. **Indirizzo email**: `SITE.contactEmail` deve essere una casella attiva.

## Deploy

### Vercel
1. Importa il repository; framework «Next.js», nessuna configurazione extra.
2. Aggiungi le variabili d'ambiente (almeno `PUZZLE_SEED`) e uno store KV (Storage → KV / Upstash) collegato al progetto.
3. In **Domains** aggiungi `wordle-italiano.it` e `www.wordle-italiano.it`, imposta l'apex come principale: Vercel
   reindirizza `www` → apex. Il redirect 301 è anche in `next.config.ts` come rete di sicurezza.

### Netlify
`netlify.toml` contiene build e redirect 301 (`http` e `www` → `https://wordle-italiano.it`). Aggiungi le variabili
d'ambiente e un database Upstash per la community.

### Redirect e URL canonici
- Host canonico: `https://wordle-italiano.it` (senza `www`, senza slash finale). Tutto il resto → 301.
- Alias brevi con 301: `/come-si-gioca`, `/soluzione`, `/illimitato`, `/sfida-amico`, `/wordle-a-scuola`, `/rss`.
- I link del Duello (`/duello?s=…`) hanno `X-Robots-Tag: noindex` perché contengono la parola codificata.

## Dopo il deploy (SEO)

- Invia `https://wordle-italiano.it/sitemap.xml` a Google Search Console e Bing Webmaster Tools.
- IndexNow: `npm run indexnow` invia tutti gli URL; `node scripts/indexnow.mjs --recent` solo quelli cambiati negli ultimi
  2 giorni. Programmalo ogni giorno (cron o GitHub Action) per far scoprire subito la nuova pagina `/parola/N`.
  La chiave è il file `public/b316d0b34289612db370d5d6d304447f.txt`.
- File per i motori di risposta: `/llms.txt`, `/llms-full.txt`; `robots.txt` consente esplicitamente GPTBot,
  OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended, Applebot-Extended, Bingbot,
  Googlebot.

## Dati e script

| Comando | Cosa fa |
| --- | --- |
| `npm run words` | Rigenera gli elenchi da `dictionary-it` (Hunspell, GPL-3.0) e `an-array-of-italian-words` (MIT): `data/answers-it.json` (1.709 soluzioni), `data/valid-it.json` (6.031 tentativi a 5 lettere), elenchi a 4/6/7 lettere e i file in `public/data/`. |
| `npm run merge-definitions` | Unisce `data/definitions-src/*` in `data/definitions-it.json` (definizione, esempio, etimologia per ogni soluzione) e verifica che non manchi nessuna parola. |
| `npm run stats` | Ricalcola le statistiche sulle lettere usate negli articoli (`data/stats/letter-stats.*`). |
| `npm run schede` | Genera i 5 PDF in `public/schede/`. Usa solo parole di 4, 6 e 7 lettere e si ferma se trova una soluzione del giorno. |
| `npm run data` | Tutti i passaggi sopra, in ordine. |

Curare le parole: `scripts/lib/curation.mjs` contiene parole escluse (offensive, straniere, troppo rare) e aggiunte manuali.
Dopo una modifica esegui `npm run data` e controlla le definizioni mancanti segnalate dallo script.

> **Attenzione**: cambiare `answers-it.json` dopo il lancio cambia l'ordine delle parole future (e passate, se cambia la
> lunghezza dell'elenco). Per correggere una parola dopo il lancio sostituiscila nella stessa posizione.

### Come restano segrete le soluzioni
- L'elenco delle soluzioni è solo lato server (`src/lib/server/puzzles.ts`, `server-only`): non è nel bundle JS né in `public/`.
- `/api/puzzle` restituisce solo la parola di oggi o di giorni passati, codificata; i numeri futuri danno 404.
- Le pagine `/parola/N` esistono solo per i giorni passati (ISR ogni 10 minuti); anche le immagini OG.
- `public/data/valid-5.json` contiene le soluzioni mescolate a tutti gli altri tentativi validi, senza ordine né indicazioni.

## Struttura

```
content/blog/*.mdx          20 articoli (frontmatter: title, metaTitle, description, inBreve, tldr, faq, related…)
content/keyword-map.md      mappa delle parole chiave (una pagina per intento, nessuna cannibalizzazione)
data/                       elenchi di parole, definizioni, statistiche
public/data/                tentativi validi e parole di pratica (caricati dal gioco quando servono)
public/schede/              PDF per la scuola
scripts/                    generazione dati, PDF, controlli SEO, IndexNow
src/app/                    pagine (App Router), API, sitemap, robots, feed, llms
src/components/game/        gioco: griglia, tastiera, fine partita, statistiche
src/lib/game/               logica pura: punteggio, date (Europe/Rome), calendario, codifica
src/lib/client/             localStorage, classifica locale, suoni/vibrazione, fetch del puzzle
src/lib/server/             soluzioni e statistiche community (solo server)
src/lib/seo/                metadata, JSON-LD, OG, sitemap, llms
tests/unit/                 test Vitest
tests/e2e/                  test Playwright (npm run test:e2e)
```

## Licenze

- Codice: tuo, da licenziare come preferisci.
- Elenchi di parole in `data/` e `public/data/`: derivati da `dictionary-it` → **GPL-3.0**. Se ridistribuisci questi file,
  mantieni la stessa licenza e l'attribuzione (vedi `/chi-siamo`).
- Definizioni, articoli e schede: contenuti originali del progetto.
- Font Inter e Fraunces: SIL Open Font License 1.1.
