import { ImageResponse } from "next/og";

/** Square PNG of the 2×2 tile logo, rendered at build time (apple-icon, PWA icons, Organization logo). */
export function brandIcon(size: number, { padded = true }: { padded?: boolean } = {}) {
  const pad = padded ? Math.round(size * 0.14) : Math.round(size * 0.06);
  const gap = Math.round(size * 0.05);
  const tile = Math.floor((size - pad * 2 - gap) / 2);
  const r = Math.round(tile * 0.22);
  const colors = ["#2E7D4F", "#D9A52B", "#64748B", "#2E7D4F"];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#FBFAF7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", width: tile * 2 + gap, gap }}>
          {colors.map((c, i) => (
            <div key={i} style={{ width: tile, height: tile, borderRadius: r, background: c }} />
          ))}
        </div>
      </div>
    ),
    { width: size, height: size },
  );
}
