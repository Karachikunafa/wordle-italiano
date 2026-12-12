import { indexXml, xmlHeaders } from "@/lib/seo/sitemap";

// Regenerated hourly so the "parole" sitemap's lastmod follows the daily word.
export const revalidate = 3600;

export function GET() {
  return new Response(indexXml(), { headers: xmlHeaders });
}
