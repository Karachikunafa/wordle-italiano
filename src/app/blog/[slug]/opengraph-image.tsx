import { getAllPosts, getPost, categoryOf } from "@/lib/content/blog";
import { ogImage, OG_SIZE } from "@/lib/seo/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Copertina dell'articolo";

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPost(slug);
  return ogImage({ kicker: p ? `Blog · ${categoryOf(p.category).name}` : "Blog", title: p?.title ?? "Parolì" });
}
