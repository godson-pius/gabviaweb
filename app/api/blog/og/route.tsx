import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

// Deterministic palette selection per article slug so every post gets a unique visual identity
const PALETTES = [
  {
    bg: "linear-gradient(135deg, #060913 0%, #0b1d3a 52%, #042f2e 100%)",
    orb1: "rgba(14, 165, 233, 0.35)",
    orb2: "rgba(16, 185, 129, 0.28)",
    accent: "#38bdf8",
    badgeBg: "rgba(14, 165, 233, 0.16)",
    badgeBorder: "rgba(56, 189, 248, 0.4)",
  },
  {
    bg: "linear-gradient(135deg, #09090b 0%, #1e1b4b 55%, #0f172a 100%)",
    orb1: "rgba(139, 92, 246, 0.35)",
    orb2: "rgba(56, 189, 248, 0.28)",
    accent: "#a78bfa",
    badgeBg: "rgba(139, 92, 246, 0.18)",
    badgeBorder: "rgba(167, 139, 250, 0.42)",
  },
  {
    bg: "linear-gradient(135deg, #050b0e 0%, #064e3b 52%, #0c192c 100%)",
    orb1: "rgba(16, 185, 129, 0.35)",
    orb2: "rgba(250, 204, 21, 0.2)",
    accent: "#34d399",
    badgeBg: "rgba(16, 185, 129, 0.16)",
    badgeBorder: "rgba(52, 211, 153, 0.42)",
  },
  {
    bg: "linear-gradient(135deg, #09090b 0%, #172554 50%, #3b0764 100%)",
    orb1: "rgba(59, 130, 246, 0.36)",
    orb2: "rgba(236, 72, 153, 0.24)",
    accent: "#60a5fa",
    badgeBg: "rgba(59, 130, 246, 0.16)",
    badgeBorder: "rgba(96, 165, 250, 0.42)",
  },
];

function hashSlug(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get("title") || "Gabvia Global News Briefing").slice(0, 110);
  const category = (searchParams.get("category") || "News & Announcements").slice(0, 32);
  const slug = searchParams.get("slug") || title;
  const date = (searchParams.get("date") || "Gabvia News Desk").slice(0, 32);

  const hash = hashSlug(slug);
  const palette = PALETTES[hash % PALETTES.length];

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: palette.bg,
          color: "#ffffff",
          fontFamily: "sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Ambient Decorative Glow Orbs */}
        <div
          style={{
            position: "absolute",
            top: "-120px",
            right: "-90px",
            width: "480px",
            height: "480px",
            borderRadius: "9999px",
            background: palette.orb1,
            filter: "blur(90px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-140px",
            left: "-80px",
            width: "440px",
            height: "440px",
            borderRadius: "9999px",
            background: palette.orb2,
            filter: "blur(90px)",
          }}
        />

        {/* Top Row: Brand & Category Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 2,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "46px",
                height: "46px",
                borderRadius: "14px",
                background: "linear-gradient(135deg, #005EFF 0%, #00A3FF 55%, #00E8F0 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: 900,
                color: "#ffffff",
              }}
            >
              G
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "24px", fontWeight: 800, letterSpacing: "-0.02em" }}>
                Gabvia
              </span>
              <span style={{ fontSize: "13px", color: "#94a3b8", letterSpacing: "0.14em", textTransform: "uppercase" }}>
                NEWS &amp; INSIGHTS
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 22px",
              borderRadius: "9999px",
              background: palette.badgeBg,
              border: `1.5px solid ${palette.badgeBorder}`,
              color: palette.accent,
              fontSize: "16px",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            {category}
          </div>
        </div>

        {/* Center Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            zIndex: 2,
            maxWidth: "1020px",
          }}
        >
          <div
            style={{
              fontSize: title.length > 72 ? "46px" : "56px",
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            {title}
          </div>
        </div>

        {/* Bottom Footer Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: "24px",
            zIndex: 2,
          }}
        >
          <span style={{ fontSize: "18px", color: "#cbd5e1", fontWeight: 600 }}>
            {date}
          </span>
          <span style={{ fontSize: "18px", color: palette.accent, fontWeight: 700 }}>
            gabvia.app/blog
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
      },
    }
  );
}
