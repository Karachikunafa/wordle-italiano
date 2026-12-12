import { Breadcrumbs } from "./Breadcrumbs";

/** Shared shell for text pages (about, policies, contacts). */
export function InfoPage({
  title,
  crumb,
  path,
  updated,
  children,
}: {
  title: string;
  crumb: string;
  path: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ name: crumb, href: path }]} />
      <h1 className="text-[length:var(--step-3)] font-bold">{title}</h1>
      {updated ? <p className="mt-1 text-sm text-[var(--muted)]">Ultimo aggiornamento: {updated}</p> : null}
      <div className="prose mt-6">{children}</div>
    </div>
  );
}
