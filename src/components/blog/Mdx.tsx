import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { Tiles } from "@/components/game/Tiles";
import { PlayCta } from "./PlayCta";
import { slugify } from "@/lib/content/blog";

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node && typeof node === "object" && "props" in node) return textOf((node as { props: { children?: React.ReactNode } }).props.children);
  return "";
}

function Callout({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <aside className="not-prose my-6 rounded-2xl border border-[var(--line)] border-l-4 border-l-[var(--brand)] bg-[var(--card)] p-4">
      {title ? <p className="mb-1 font-bold">{title}</p> : null}
      <div className="text-[0.97rem] [&>p+p]:mt-2">{children}</div>
    </aside>
  );
}

const components = {
  h2: ({ children }: { children: React.ReactNode }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
  h3: ({ children }: { children: React.ReactNode }) => <h3 id={slugify(textOf(children))}>{children}</h3>,
  a: ({ href = "", children }: { href?: string; children: React.ReactNode }) =>
    href.startsWith("/") ? <Link href={href}>{children}</Link> : <a href={href} rel="noopener" target="_blank">{children}</a>,
  Tiles,
  Callout,
  PlayCta,
};

export function Mdx({ source }: { source: string }) {
  return (
    <MDXRemote
      source={source}
      components={components as never}
      options={{ mdxOptions: { remarkPlugins: [remarkGfm] }, blockJS: true, blockDangerousJS: true }}
    />
  );
}
