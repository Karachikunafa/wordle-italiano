import Link from "next/link";
import { CATEGORIES, DISCLAIMER, SITE } from "@/config/site";
import { Logo } from "./Header";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 border-t border-[var(--line)] bg-[var(--card)]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-[var(--muted)]">{SITE.description}</p>
        </div>
        <nav aria-label="Gioca">
          <h2 className="mb-2 font-sans text-sm font-bold uppercase tracking-wide">Gioca</h2>
          <ul className="space-y-1.5 text-sm">
            <li><Link href="/" className="hover:underline">Parola del giorno</Link></li>
            <li><Link href="/soluzione-di-oggi" className="hover:underline">Soluzione di oggi</Link></li>
            <li><Link href="/gioca-illimitato" className="hover:underline">Modalità illimitata</Link></li>
            <li><Link href="/duello" className="hover:underline">Duello con un amico</Link></li>
            <li><Link href="/archivio" className="hover:underline">Archivio delle parole</Link></li>
            <li><Link href="/classifica" className="hover:underline">Classifica locale</Link></li>
            <li><Link href="/wordle-a-scuola/schede" className="hover:underline">Schede per la scuola</Link></li>
          </ul>
        </nav>
        <nav aria-label="Blog">
          <h2 className="mb-2 font-sans text-sm font-bold uppercase tracking-wide">Blog</h2>
          <ul className="space-y-1.5 text-sm">
            <li><Link href="/blog" className="hover:underline">Tutti gli articoli</Link></li>
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/blog/categoria/${c.slug}`} className="hover:underline">{c.name}</Link>
              </li>
            ))}
            <li><Link href="/feed.xml" className="hover:underline">Feed RSS</Link></li>
          </ul>
        </nav>
        <nav aria-label="Informazioni">
          <h2 className="mb-2 font-sans text-sm font-bold uppercase tracking-wide">Informazioni</h2>
          <ul className="space-y-1.5 text-sm">
            <li><Link href="/chi-siamo" className="hover:underline">Chi siamo</Link></li>
            <li><Link href="/politica-editoriale" className="hover:underline">Politica editoriale</Link></li>
            <li><Link href="/contatti" className="hover:underline">Contatti</Link></li>
            <li><Link href="/privacy" className="hover:underline">Privacy</Link></li>
            <li><Link href="/cookie" className="hover:underline">Cookie</Link></li>
            <li><a href="/sitemap.xml" className="hover:underline">Mappa del sito</a></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-[var(--line)]">
        <div className="mx-auto max-w-6xl px-4 py-5 text-xs text-[var(--muted)]">
          <p>{DISCLAIMER}</p>
          <p className="mt-1">© {year} {SITE.name} · {SITE.domain}</p>
        </div>
      </div>
      <div className="tricolore" aria-hidden="true" />
    </footer>
  );
}
