import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

// ─── 5 AI icons that ride the parabolic arc ────────────────────────────────
//
// We have 3 first-party AI logos (Claude / Gemini / ChatGPT) plus 2 big-tech
// AI brands (Microsoft Copilot, Apple Intelligence) from the popular-vendor
// logo set. The 3 main AI tools sit in the centre of the arc; the two
// big-tech brands flank the edges.

type ArcIcon = {
  name: string;
  brand: string;
  logo: string;
};

const ARC_ICONS: ArcIcon[] = [
  { name: "Microsoft", brand: "#0078D4", logo: "popular-vendor-logo/microsoft.png" },
  { name: "Claude",    brand: "#D97757", logo: "logo/claude.png"                   },
  { name: "ChatGPT",   brand: "#10A37F", logo: "logo/chat-gpt.png"                 },
  { name: "Gemini",    brand: "#8E7BEF", logo: "logo/google-gemini.png"            },
  { name: "Apple",     brand: "#1A1A1A", logo: "popular-vendor-logo/apple.png"     },
];

// ─── Arc geometry ──────────────────────────────────────────────────────────
//
// Parabola: y = TOP + (EDGE - TOP) * t²
//   t goes from -1 (far left) → +1 (far right)
//   peaks at the centre (t = 0, y = TOP)
//   reaches y = EDGE at the two ends

const ARC_CENTER_X    = 960;
const ARC_TOP_Y       = 70;     // peak — centre icon y position
const ARC_EDGE_Y      = 240;    // far-left / far-right icon y position
const ARC_HALF_WIDTH  = 720;    // distance from centre to edge icons
const ICON_SIZE       = 150;
const ICON_RADIUS     = 30;
const ICON_INNER      = 92;
const MAX_ROTATION    = 18;     // edge icons tilt this many degrees

// ─── Static thumbnail (1 s buffer for studio preview) ──────────────────────

export const COMPARISON_THUMBNAIL_ARC_TOTAL_FRAMES = 60;

export const ComparisonThumbnailArc: React.FC = () => {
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

      {/* ── Top-down dark gradient ── */}
      {/*  - top 0-25 % gets darkened so the icons pop                      */}
      {/*  - middle and bottom stay clean so the host's face is untouched   */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.3) 22%, transparent 42%)",
        }}
      />

      {/* ── Parabolic arc of AI icon squircles ── */}
      {ARC_ICONS.map((icon, i) => {
        const n = ARC_ICONS.length;
        const t = (i / (n - 1)) * 2 - 1; // -1 → +1
        const x = ARC_CENTER_X + t * ARC_HALF_WIDTH;
        const y = ARC_TOP_Y + (ARC_EDGE_Y - ARC_TOP_Y) * (t * t);
        const rotation = t * MAX_ROTATION;

        return (
          <div
            key={icon.name}
            style={{
              position: "absolute",
              left: x - ICON_SIZE / 2,
              top: y - ICON_SIZE / 2,
              width: ICON_SIZE,
              height: ICON_SIZE,
              transform: `rotate(${rotation}deg)`,
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: ICON_RADIUS,
                backgroundColor: "#FFFFFF",
                border: `5px solid ${icon.brand}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow:
                  "0 24px 50px rgba(0,0,0,0.55), " +
                  "0 0 0 1px rgba(255,255,255,0.12), " +
                  "inset 0 2px 0 rgba(255,255,255,0.45)",
              }}
            >
              <Img
                src={staticFile(icon.logo)}
                style={{
                  width: ICON_INNER,
                  height: ICON_INNER,
                  objectFit: "contain",
                }}
              />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
