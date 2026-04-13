import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

// ─── Three AI tools ─────────────────────────────────────────────────────────

const TOOLS = [
  { name: "Claude",  brand: "#D97757", logo: "logo/claude.png"        },
  { name: "Gemini",  brand: "#8E7BEF", logo: "logo/google-gemini.png" },
  { name: "ChatGPT", brand: "#10A37F", logo: "logo/chat-gpt.png"      },
];

const ACCENT_RED = "#EF4444";

// ─── Static thumbnail (1 s buffer for studio preview) ──────────────────────

export const COMPARISON_THUMBNAIL_VS_TOTAL_FRAMES = 60;

export const ComparisonThumbnailVs: React.FC = () => {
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

      {/* ── Right-side dark gradient overlay ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, transparent 42%, rgba(0,0,0,0.55) 58%, rgba(0,0,0,0.92) 82%)",
        }}
      />

      {/* ── Right-side content stack (headline + VS battle row) ── */}
      <div
        style={{
          position: "absolute",
          right: 70,
          top: 0,
          bottom: 0,
          width: 1040,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-end",
          textAlign: "right",
          paddingTop: 60,
          paddingBottom: 60,
        }}
      >
        {/* Top eyebrow */}
        <div
          style={{
            fontSize: 30,
            fontWeight: 900,
            color: ACCENT_RED,
            letterSpacing: 6,
            textTransform: "uppercase",
            marginBottom: 14,
            textShadow: "0 2px 12px rgba(0,0,0,0.6)",
          }}
        >
          After 100+ prompts
        </div>

        {/* Big two-line headline */}
        <div
          style={{
            fontSize: 156,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: "-4px",
            lineHeight: 0.92,
            textShadow: "0 6px 30px rgba(0,0,0,0.75)",
          }}
        >
          I picked
          <br />
          <span
            style={{
              display: "inline-block",
              color: ACCENT_RED,
              fontStyle: "italic",
            }}
          >
            one.
          </span>
        </div>

        {/* Logos with VS separators */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 26,
            marginTop: 60,
          }}
        >
          {TOOLS.map((tool, i) => (
            <React.Fragment key={tool.name}>
              <div
                style={{
                  width: 156,
                  height: 156,
                  borderRadius: "50%",
                  backgroundColor: "#FFFFFF",
                  border: `5px solid ${tool.brand}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 18px 48px ${tool.brand}aa, 0 0 0 1px rgba(255,255,255,0.12)`,
                }}
              >
                <Img
                  src={staticFile(tool.logo)}
                  style={{ width: 86, height: 86, objectFit: "contain" }}
                />
              </div>

              {i < TOOLS.length - 1 && (
                <div
                  style={{
                    fontSize: 42,
                    fontWeight: 900,
                    color: ACCENT_RED,
                    fontStyle: "italic",
                    letterSpacing: -1,
                    textShadow: "0 2px 10px rgba(0,0,0,0.7)",
                  }}
                >
                  vs
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
