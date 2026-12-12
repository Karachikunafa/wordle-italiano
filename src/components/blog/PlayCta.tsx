import Link from "next/link";

export function PlayCta({ title = "Mettiti alla prova", text = "La parola di oggi ti aspetta: sei tentativi, una sola parola, uguale per tutti." }: { title?: string; text?: string }) {
  return (
    <aside className="not-prose card my-8 flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between" aria-label="Gioca ora">
      <div>
        <p className="font-display text-lg font-bold">{title}</p>
        <p className="text-sm text-[var(--muted)]">{text}</p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Link href="/" className="rounded-xl bg-[var(--brand)] px-4 py-2.5 font-semibold text-white no-underline">
          Gioca ora
        </Link>
        <Link href="/gioca-illimitato" className="rounded-xl border border-[var(--line)] px-4 py-2.5 font-semibold no-underline">
          Illimitata
        </Link>
      </div>
    </aside>
  );
}
