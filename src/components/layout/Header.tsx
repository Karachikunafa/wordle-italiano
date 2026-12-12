import Link from "next/link";
import { NAV, SITE } from "@/config/site";
import { HeaderActions } from "./HeaderActions";

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="1" y="1" width="14" height="14" rx="4" fill="var(--correct)" />
        <rect x="17" y="1" width="14" height="14" rx="4" fill="var(--present)" />
        <rect x="1" y="17" width="14" height="14" rx="4" fill="var(--absent)" />
        <rect x="17" y="17" width="14" height="14" rx="4" fill="var(--correct)" />
      </svg>
      <span className="font-display text-xl font-bold tracking-tight">{SITE.name}</span>
    </span>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] backdrop-blur">
      <div className="tricolore" aria-hidden="true" />
      <div className="mx-auto flex h-[49px] max-w-6xl items-center justify-between gap-3 px-3 sm:px-4">
        <div className="flex items-center gap-1">
          <details className="relative md:hidden">
            <summary className="list-none cursor-pointer rounded-lg p-2 hover:bg-[var(--line)] [&::-webkit-details-marker]:hidden" aria-label="Apri il menu">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </summary>
            <nav aria-label="Menu principale mobile" className="card absolute left-0 top-11 z-50 w-60 p-2">
              <ul>
                {NAV.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="block rounded-lg px-3 py-2 font-medium hover:bg-[var(--line)]">
                      {n.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/gioca-illimitato" className="block rounded-lg px-3 py-2 font-medium hover:bg-[var(--line)]">
                    Illimitata
                  </Link>
                </li>
                <li>
                  <Link href="/duello" className="block rounded-lg px-3 py-2 font-medium hover:bg-[var(--line)]">
                    Duello
                  </Link>
                </li>
                <li>
                  <Link href="/classifica" className="block rounded-lg px-3 py-2 font-medium hover:bg-[var(--line)]">
                    Classifica
                  </Link>
                </li>
              </ul>
            </nav>
          </details>
          <Link href="/" aria-label={`${SITE.name} – torna alla parola del giorno`} className="rounded-lg px-1">
            <Logo />
          </Link>
        </div>
        <nav aria-label="Menu principale" className="hidden md:block">
          <ul className="flex items-center gap-1 text-[0.92rem] font-medium">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="rounded-lg px-3 py-2 hover:bg-[var(--line)]">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <HeaderActions />
      </div>
    </header>
  );
}
