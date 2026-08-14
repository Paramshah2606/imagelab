import { SITE } from "@/lib/site";

/**
 * Shared Open Graph card layout.
 *
 * Rendered by Satori, which supports a subset of CSS — flexbox only, no
 * grid, and every element needs an explicit display. Kept deliberately plain
 * so it renders identically wherever it's used.
 */

const INK = "#111011";
const PAPER = "#f6f5f3";
const MUTED = "#8f8c86";
const ACCENT = "#7c72ff";

export const OG_SIZE = { width: 1200, height: 630 };

export function OgCard({ title, subtitle, eyebrow }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: INK,
        padding: 72,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 56,
            height: 56,
            borderRadius: 16,
            backgroundColor: PAPER,
          }}
        >
          {/* The brand chevrons, drawn as two rotated bars per stroke. */}
          <svg width="34" height="34" viewBox="0 0 32 32" fill="none">
            <path
              d="M11 9.5 16 14l5-4.5M11 22.5 16 18l5 4.5"
              stroke={ACCENT}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div style={{ display: "flex", fontSize: 30, fontWeight: 600, color: PAPER }}>
          {SITE.name}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        {eyebrow && (
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: ACCENT,
              marginBottom: 20,
            }}
          >
            {eyebrow}
          </div>
        )}
        <div
          style={{
            display: "flex",
            fontSize: title.length > 34 ? 62 : 76,
            fontWeight: 700,
            color: PAPER,
            lineHeight: 1.08,
            letterSpacing: -2,
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              display: "flex",
              fontSize: 28,
              color: MUTED,
              marginTop: 22,
              lineHeight: 1.35,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: MUTED }}>
        <div style={{ display: "flex", width: 10, height: 10, borderRadius: 5, backgroundColor: ACCENT }} />
        Runs in your browser · nothing uploaded
      </div>
    </div>
  );
}
