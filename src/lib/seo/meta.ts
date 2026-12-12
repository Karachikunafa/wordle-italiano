import type { Metadata } from "next";
import { SITE } from "@/config/site";

/**
 * Per-page metadata: unique title/description, self-referencing canonical,
 * hreflang it-IT + x-default, Open Graph and Twitter cards.
 */
export function pageMeta({
  title,
  description,
  path,
  type = "website",
  image,
  publishedTime,
  modifiedTime,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  image?: string;
  publishedTime?: string;
  modifiedTime?: string;
  noindex?: boolean;
}): Metadata {
  const url = path === "/" ? `${SITE.url}/` : `${SITE.url}${path}`;
  const images = [{ url: image ?? "/opengraph-image", width: 1200, height: 630, alt: title }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { "it-IT": url, "x-default": url } },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: SITE.name,
      locale: SITE.locale,
      images,
      ...(type === "article" ? { publishedTime, modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}
