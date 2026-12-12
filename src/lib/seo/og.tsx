import { ImageResponse } from "next/og";
import { SITE } from "@/config/site";

export const OG_SIZE = { width: 1200, height: 630 };

const COLORS = { c: "#2E7D4F", p: "#D9A52B", a: "#64748B" };

/** Shared Open Graph card: brand, title, optional tile row. */
export function ogImage({ kicker, title, tiles }: { kicker: string; title: string; tiles?: { word: string; states: string } }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#FBFAF7", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", height: 12 }}>
          <div style={{ flex: 1, background: "#009246" }} />
          <div style={{ flex: 1, background: "#F4F5F0" }} />
          <div style={{ flex: 1, background: "#CE2B37" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "56px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ display: "flex", flexWrap: "wrap", width: 56, height: 56, gap: 4 }}>
              <div style={{ width: 26, height: 26, borderRadius: 7, background: COLORS.c }} />
              <div style={{ width: 26, height: 26, borderRadius: 7, background: COLORS.p }} />
              <div style={{ width: 26, height: 26, borderRadius: 7, background: COLORS.a }} />
              <div style={{ width: 26, height: 26, borderRadius: 7, background: COLORS.c }} />
            </div>
            <div style={{ fontSize: 44, fontWeight: 800, color: "#17202B" }}>{SITE.name}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: "#2E7D4F", textTransform: "uppercase", letterSpacing: 2 }}>{kicker}</div>
            <div style={{ fontSize: title.length > 60 ? 54 : 64, fontWeight: 800, color: "#17202B", lineHeight: 1.1 }}>{title}</div>
          </div>
          {tiles ? (
            <div style={{ display: "flex", gap: 12 }}>
              {[...tiles.word.toUpperCase()].map((l, i) => (
                <div
                  key={i}
                  style={{
                    width: 96, height: 96, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 56, fontWeight: 800, color: tiles.states[i] === "p" ? "#1B1505" : "#FFFFFF",
                    background: COLORS[(tiles.states[i] as "c" | "p" | "a") ?? "a"],
                  }}
                >
                  {l}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 28, color: "#526071" }}>{`${SITE.domain} · La parola del giorno, in italiano`}</div>
          )}
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
