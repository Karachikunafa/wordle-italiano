import { brandIcon } from "@/lib/seo/brandIcon";

export const dynamic = "force-static";

export function GET() {
  return brandIcon(512, { padded: false });
}
