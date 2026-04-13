import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ─── Palette ─────────────────────────────────────────────────────────────────

const BG           = "#F5F7FA";
const INK          = "#1A1A1A";
const SOFT_INK     = "#5C5C5C";
const GEMINI_BRAND = "#8E7BEF";

// ─── Vertical layout (1080×1920) ─────────────────────────────────────────────

const W         = 1080;
const H         = 1920;
const CENTER_X  = 540;
const CENTER_Y  = 960;
const GEMINI_R  = 130;
const RING_R    = 380;
const ICON_SIZE = 134;

// ─── Google Workspace items (orbital nodes) ─────────────────────────────────

type GApp = {
  name: string;
  brand: string;
  logo: string;
};

const GOOGLE_APPS: GApp[] = [
  { name: "Gmail",    brand: "#EA4335", logo: "google-product-logo/google-gmail.png"    },
  { name: "Docs",     brand: "#4285F4", logo: "google-product-logo/google-docs.png"     },
  { name: "Sheets",   brand: "#0F9D58", logo: "google-product-logo/google-sheets.png"   },
  { name: "Slides",   brand: "#F4B400", logo: "google-product-logo/google-slides.png"   },
  { name: "Drive",    brand: "#34A853", logo: "google-product-logo/google-drive.png"    },
  { name: "Meet",     brand: "#00897B", logo: "google-product-logo/google-meet.png"     },
  { name: "Calendar", brand: "#1A73E8", logo: "google-product-logo/google-calendar.png" },
];

// ─── Timeline ────────────────────────────────────────────────────────────────

const HEADER_S   = 0;
const GEMINI_S   = 28;
const RING_BASE  = 60;     // first orbit icon springs in
const RING_GAP   = 8;      // stagger between icons
const ROTATE_S   = 130;    // when the ring starts rotating
const CTA_S      = 280;
const ROT_SPEED  = 12;     // degrees per second

export const GEMINI_GOOGLE_HUB_TOTAL_FRAMES = 480;

// ─── Main ────────────────────────────────────────────────────────────────────

export const GeminiGoogleHub: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Header fade-down
  const headerP = interpolate(frame, [HEADER_S, HEADER_S + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Gemini center spring
  const gemP = spring({
    frame,
    fps,
    delay: GEMINI_S,
    config: { damping: 14, stiffness: 130 },
  });

  // Per-icon springs (staggered around the ring)
  const iconSprings = GOOGLE_APPS.map((_, i) =>
    spring({
      frame,
      fps,
      delay: RING_BASE + i * RING_GAP,
      config: { damping: 14, stiffness: 150 },
    })
  );

  // Continuous slow rotation — fidget-spinner spin around the Gemini hub
  const rotateProgress = Math.max(0, frame - ROTATE_S) / fps;
  const ringRot = rotateProgress * ROT_SPEED;

  // CTA fade
  const ctaP = interpolate(frame, [CTA_S, CTA_S + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Orbital ring opacity (the dotted decoration)
  const orbitP = interpolate(frame, [RING_BASE - 10, RING_BASE + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{ backgroundColor: BG, fontFamily: "Inter, sans-serif" }}
    >
      {/* ── Header ── */}
      <div
        style={{
          position: "absolute",
          top: 60,
          left: 40,
          right: 40,
          textAlign: "center",
          opacity: headerP,
          transform: `translateY(${(1 - headerP) * -10}px)`,
        }}
      >
        <div
          style={{
            fontSize: 16,
            fontWeight: 800,
            color: GEMINI_BRAND,
            letterSpacing: 4,
            textTransform: "uppercase",
            marginBottom: 8,
          }}
        >
          Where Gemini Wins
        </div>
        <div
          style={{
            fontSize: 42,
            fontWeight: 800,
            color: INK,
            letterSpacing: "-0.5px",
            lineHeight: 1.15,
          }}
        >
          Native to{" "}
          <span style={{ color: GEMINI_BRAND }}>Google Workspace.</span>
        </div>
      </div>

      {/* ── Decorative dotted orbital ring ── */}
      <svg
        style={{ position: "absolute", inset: 0 }}
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
      >
        <circle
          cx={CENTER_X}
          cy={CENTER_Y}
          r={RING_R}
          fill="none"
          stroke={`${GEMINI_BRAND}55`}
          strokeWidth={2.5}
          strokeDasharray="6 10"
          opacity={orbitP * 0.9}
        />
      </svg>

      {/* ── Rotating ring of Google Workspace icons ── */}
      <div
        style={{
          position: "absolute",
          left: CENTER_X,
          top: CENTER_Y,
          width: 0,
          height: 0,
          transform: `rotate(${ringRot}deg)`,
        }}
      >
        {GOOGLE_APPS.map((app, i) => {
          // Distribute 8 icons evenly around the ring, starting at the top
          const angleDeg = (i / GOOGLE_APPS.length) * 360 - 90;
          const rad = (angleDeg * Math.PI) / 180;
          const x = Math.cos(rad) * RING_R;
          const y = Math.sin(rad) * RING_R;
          const spr = iconSprings[i];

          return (
            <div
              key={app.name}
              style={{
                position: "absolute",
                left: x - ICON_SIZE / 2,
                top: y - ICON_SIZE / 2,
                width: ICON_SIZE,
                height: ICON_SIZE,
                // Counter-rotate so each icon stays upright while orbiting
                transform: `rotate(${-ringRot}deg) scale(${spr})`,
                transformOrigin: "center center",
                opacity: spr,
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  backgroundColor: "#FFFFFF",
                  border: `4px solid ${app.brand}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 14px 36px ${app.brand}55, 0 0 0 1px rgba(0,0,0,0.05)`,
                }}
              >
                <Img
                  src={staticFile(app.logo)}
                  style={{
                    width: 78,
                    height: 78,
                    objectFit: "contain",
                  }}
                />
              </div>
              <div
                style={{
                  marginTop: 10,
                  textAlign: "center",
                  fontSize: 16,
                  fontWeight: 800,
                  color: INK,
                  letterSpacing: 0.6,
                  whiteSpace: "nowrap",
                }}
              >
                {app.name}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Gemini center hub ── */}
      <div
        style={{
          position: "absolute",
          left: CENTER_X - GEMINI_R,
          top: CENTER_Y - GEMINI_R,
          width: GEMINI_R * 2,
          height: GEMINI_R * 2,
          borderRadius: "50%",
          backgroundColor: "#FFFFFF",
          border: `6px solid ${GEMINI_BRAND}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          boxShadow: `0 18px 60px ${GEMINI_BRAND}55, 0 0 0 1px rgba(0,0,0,0.04)`,
          opacity: gemP,
          transform: `scale(${gemP})`,
        }}
      >
        <Img
          src={staticFile("logo/google-gemini.png")}
          style={{ width: 110, height: 110, objectFit: "contain" }}
        />
        <div style={{ fontSize: 18, fontWeight: 800, color: INK }}>Gemini</div>
      </div>

      {/* ── CTA ── */}
      <div
        style={{
          position: "absolute",
          bottom: 70,
          left: 40,
          right: 40,
          textAlign: "center",
          opacity: ctaP,
          transform: `translateY(${(1 - ctaP) * 12}px)`,
        }}
      >
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: SOFT_INK,
            lineHeight: 1.4,
          }}
        >
          Live in Docs, Gmail, and Meet?{" "}
          <span style={{ color: INK, fontWeight: 800 }}>
            Gemini just fits.
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
