import { SITEMAPS, sitemapEntries, urlsetXml, xmlHeaders, type SitemapName } from "@/lib/seo/sitemap";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return SITEMAPS.map((name) => ({ name: `${name}.xml` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const key = name.replace(/\.xml$/, "") as SitemapName;
  if (!SITEMAPS.includes(key)) return new Response("Not found", { status: 404 });
  return new Response(urlsetXml(sitemapEntries(key)), { headers: xmlHeaders });
}
