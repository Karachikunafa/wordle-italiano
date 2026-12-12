import { JsonLd } from "@/components/seo/JsonLd";
import { faqSchema, type FaqItem } from "@/lib/seo/schema";

/** Visible FAQ (native <details>, no JS) mirrored 1:1 in FAQPage JSON-LD. */
export function Faq({ items, title = "Domande frequenti", id = "faq" }: { items: FaqItem[]; title?: string; id?: string }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby={id} className="not-prose">
      <h2 id={id} className="mb-4 text-[length:var(--step-2)] font-bold">
        {title}
      </h2>
      <div className="divide-y divide-[var(--line)] rounded-2xl border border-[var(--line)] bg-[var(--card)]">
        {items.map((f) => (
          <details key={f.q} className="group p-4">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
              <h3 className="font-sans text-base">{f.q}</h3>
              <span aria-hidden="true" className="mt-0.5 transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-2 text-[var(--muted)]">{f.a}</p>
          </details>
        ))}
      </div>
      <JsonLd data={faqSchema(items)} />
    </section>
  );
}
