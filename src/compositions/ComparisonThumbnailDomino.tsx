import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

// ─── Three AI tools (one per domino block) ──────────────────────────────────

const TOOLS = [
  { name: "Claude",  brand: "#D97757", logo: "logo/claude.png"        },
  { name: "ChatGPT", brand: "#10A37F", logo: "logo/chat-gpt.png"      },
  { name: "Gemini",  brand: "#8E7BEF", logo: "logo/google-gemini.png" },
];

const BLOCK_SIZE   = 220;
const BLOCK_RADIUS = 40;

// ─── Static thumbnail (1 s buffer for studio preview) ──────────────────────

export const COMPARISON_THUMBNAIL_DOMINO_TOTAL_FRAMES = 60;

export const ComparisonThumbnailDomino: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000000",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* ── Background photograph (host shot, full bleed) ── */}
      <Img
        src={staticFile("tmp/thumbanils-background_1.1.1.jpg")}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />

      {/* ── Right-side dark gradient overlay (host face stays untouched) ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, transparent 42%, rgba(0,0,0,0.55) 58%, rgba(0,0,0,0.92) 82%)",
        }}
      />

      {/* ── Vertical column of AI domino blocks ── */}
      <div
        style={{
          position: "absolute",
          right: 100,
          top: 0,
          bottom: 0,
          width: 480,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 36,
        }}
      >
        {TOOLS.map((tool) => (
          <div
            key={tool.name}
            style={{
              width: BLOCK_SIZE,
              height: BLOCK_SIZE,
              borderRadius: BLOCK_RADIUS,
              backgroundColor: "#FFFFFF",
              border: `6px solid ${tool.brand}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 22px 60px ${tool.brand}aa, 0 0 0 1px rgba(255,255,255,0.12), inset 0 2px 0 rgba(255,255,255,0.4)`,
            }}
          >
            <Img
              src={staticFile(tool.logo)}
              style={{ width: 130, height: 130, objectFit: "contain" }}
            />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
