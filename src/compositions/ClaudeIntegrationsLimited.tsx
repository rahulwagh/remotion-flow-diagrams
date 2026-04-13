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

// ─── Palette (dark blueprint theme) ─────────────────────────────────────────

const BG           = "#0F172A";   // dark navy — blueprint canvas
const INK          = "#F1F5F9";   // slate-100
const SOFT_INK     = "#94A3B8";   // slate-400 — line color, secondary text
const CLAUDE_BRAND = "#D97757";
const ACCENT_GLOW  = "#FCA86B";   // brighter orange for packet glow

// ─── Vertical layout (1080×1920) ────────────────────────────────────────────

const W         = 1080;
const H         = 1920;
const CLAUDE_CX = 540;
const CLAUDE_CY = 960;
const CLAUDE_R  = 110;

// ─── Phase 1: 3 generic app icons + 3 solid lines (sparse / isolated feel) ──

type GenericApp = { cx: number; cy: number; brand: string; label: string };

const PHASE1_APPS: GenericApp[] = [
  { cx: 240, cy: 1240, brand: "#EC4899", label: "A" },
  { cx: 540, cy: 1340, brand: "#F59E0B", label: "B" },
  { cx: 840, cy: 1240, brand: "#3B82F6", label: "C" },
];

// ─── Phase 2: many dashed blueprint lines (growing fast feel) ───────────────

const NUM_DASH = 14;
const DASH_LINES = Array.from({ length: NUM_DASH }, (_, i) => {
  const angle = (i * 360) / NUM_DASH;
  const length = 320 + ((i * 73) % 220); // pseudo-random 320–540
  const rad = (angle * Math.PI) / 180;
  return {
    angle,
    length,
    dx: Math.cos(rad) * length,
    dy: Math.sin(rad) * length,
  };
});

// ─── Phase 3: server icon + thick highlighted line (API path) ───────────────

const SERVER_CX = 540;
const SERVER_CY = 540;

// ─── Timeline ───────────────────────────────────────────────────────────────

// Phase 1 — sparse / isolated
const HEADER_BASE_S = 0;
const CLAUDE_S      = 16;
const LINE1_S       = 50;   const LINE1_DUR = 30;
const APP_S         = 80;

// Phase 2 — blueprint draft
const HEADER2_S = 130;
const DASH_S    = 145;
const DASH_GAP  = 4;

// Phase 3 — API illuminated
const HEADER3_S = 260;
const SERVER_S  = 270;
const DIM3_S    = 270;
const THICK_S   = 280;   const THICK_DUR = 40;
const PACKETS_S = 320;
const CTA_S     = 400;

export const CLAUDE_INTEGRATIONS_LIMITED_TOTAL_FRAMES = 480;

// ─── Main ───────────────────────────────────────────────────────────────────

export const ClaudeIntegrationsLimited: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Eyebrow always visible after a quick fade-in
  const eyebrowP = interpolate(frame, [0, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Header crossfades — each one fades in then out as the next takes over
  const header1P = interpolate(
    frame,
    [HEADER_BASE_S, HEADER_BASE_S + 22, HEADER2_S - 8, HEADER2_S + 12],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const header2P = interpolate(
    frame,
    [HEADER2_S, HEADER2_S + 22, HEADER3_S - 8, HEADER3_S + 12],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const header3P = interpolate(frame, [HEADER3_S, HEADER3_S + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Claude center spring
  const claudeP = spring({
    frame,
    fps,
    delay: CLAUDE_S,
    config: { damping: 14, stiffness: 130 },
  });

  // Phase 1 solid line draws (3 lines, staggered)
  const line1P = PHASE1_APPS.map((_, i) =>
    interpolate(
      frame,
      [LINE1_S + i * 8, LINE1_S + i * 8 + LINE1_DUR],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    )
  );

  // Phase 1 app icons spring
  const appP = PHASE1_APPS.map((_, i) =>
    spring({
      frame,
      fps,
      delay: APP_S + i * 10,
      config: { damping: 14, stiffness: 160 },
    })
  );

  // Phase 1 dimming during phase 3 (still visible, faded)
  const phase1DimP = interpolate(frame, [DIM3_S, DIM3_S + 30], [1, 0.45], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Phase 2 dashed lines — energetic spring-out
  const dashSprings = DASH_LINES.map((_, i) =>
    spring({
      frame,
      fps,
      delay: DASH_S + i * DASH_GAP,
      config: { damping: 12, stiffness: 220 },
    })
  );

  // Phase 2 dim during phase 3
  const dashDimP = interpolate(frame, [DIM3_S, DIM3_S + 30], [0.55, 0.18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Phase 3 server spring
  const serverP = spring({
    frame,
    fps,
    delay: SERVER_S,
    config: { damping: 14, stiffness: 140 },
  });

  // Phase 3 thick line draw
  const thickP = interpolate(frame, [THICK_S, THICK_S + THICK_DUR], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Packet opacity
  const packetOpacity = interpolate(frame, [PACKETS_S, PACKETS_S + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Packet positions — 4 packets, triangle-wave back-and-forth
  const PACKET_COUNT = 4;
  const PACKET_PERIOD = 42;
  const packetOffsets = Array.from({ length: PACKET_COUNT }, (_, i) => {
    const t =
      ((Math.max(0, frame - PACKETS_S) + i * (PACKET_PERIOD / PACKET_COUNT)) %
        PACKET_PERIOD) /
      PACKET_PERIOD;
    return t < 0.5 ? t * 2 : 2 - t * 2;
  });

  // CTA fade-in at the very end
  const ctaP = interpolate(frame, [CTA_S, CTA_S + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Reusable header style
  const headerStyle: React.CSSProperties = {
    position: "absolute",
    top: 130,
    left: 40,
    right: 40,
    textAlign: "center",
    fontSize: 38,
    fontWeight: 800,
    color: INK,
    letterSpacing: "-0.5px",
    lineHeight: 1.2,
  };

  return (
    <AbsoluteFill
      style={{ backgroundColor: BG, fontFamily: "Inter, sans-serif" }}
    >
      {/* ── Eyebrow ── */}
      <div
        style={{
          position: "absolute",
          top: 90,
          left: 40,
          right: 40,
          textAlign: "center",
          fontSize: 16,
          fontWeight: 800,
          color: CLAUDE_BRAND,
          letterSpacing: 4,
          textTransform: "uppercase",
          opacity: eyebrowP,
          transform: `translateY(${(1 - eyebrowP) * -8}px)`,
        }}
      >
        Claude — Integrations
      </div>

      {/* ── Header 1 ── */}
      <div
        style={{
          ...headerStyle,
          opacity: header1P,
          transform: `translateY(${(1 - header1P) * 8}px)`,
        }}
      >
        Fewer integrations{" "}
        <span style={{ color: SOFT_INK }}>today.</span>
      </div>

      {/* ── Header 2 ── */}
      <div
        style={{
          ...headerStyle,
          opacity: header2P,
          transform: `translateY(${(1 - header2P) * 8}px)`,
        }}
      >
        But{" "}
        <span style={{ color: CLAUDE_BRAND }}>growing fast.</span>
      </div>

      {/* ── Header 3 ── */}
      <div
        style={{
          ...headerStyle,
          opacity: header3P,
          transform: `translateY(${(1 - header3P) * 8}px)`,
        }}
      >
        The API is{" "}
        <span style={{ color: CLAUDE_BRAND }}>widely used.</span>
      </div>

      {/* ── SVG layer: solid lines + dashed blueprint + thick line + packets ── */}
      <svg
        style={{ position: "absolute", inset: 0 }}
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
      >
        <defs>
          <filter
            id="claudeLineGlow"
            x="-100%"
            y="-100%"
            width="300%"
            height="300%"
          >
            <feGaussianBlur stdDeviation="6" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter
            id="packetGlow"
            x="-200%"
            y="-200%"
            width="500%"
            height="500%"
          >
            <feGaussianBlur stdDeviation="5" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Phase 1 — solid clean lines from Claude to each generic app */}
        {PHASE1_APPS.map((app, i) => {
          const dx = app.cx - CLAUDE_CX;
          const dy = app.cy - CLAUDE_CY;
          const ex = CLAUDE_CX + dx * line1P[i];
          const ey = CLAUDE_CY + dy * line1P[i];
          return (
            <line
              key={`line1-${i}`}
              x1={CLAUDE_CX}
              y1={CLAUDE_CY}
              x2={ex}
              y2={ey}
              stroke={SOFT_INK}
              strokeWidth={2.5}
              strokeLinecap="round"
              opacity={phase1DimP}
            />
          );
        })}

        {/* Phase 2 — dashed blueprint lines springing outward */}
        {DASH_LINES.map((line, i) => {
          const spr = dashSprings[i];
          if (spr <= 0) return null;
          const ex = CLAUDE_CX + line.dx * spr;
          const ey = CLAUDE_CY + line.dy * spr;
          return (
            <line
              key={`dash-${i}`}
              x1={CLAUDE_CX}
              y1={CLAUDE_CY}
              x2={ex}
              y2={ey}
              stroke={SOFT_INK}
              strokeWidth={2}
              strokeDasharray="9 7"
              strokeLinecap="round"
              opacity={spr * dashDimP}
            />
          );
        })}

        {/* Phase 3 — thick illuminated API line */}
        {thickP > 0 && (
          <g filter="url(#claudeLineGlow)">
            <line
              x1={CLAUDE_CX}
              y1={CLAUDE_CY}
              x2={CLAUDE_CX + (SERVER_CX - CLAUDE_CX) * thickP}
              y2={CLAUDE_CY + (SERVER_CY - CLAUDE_CY) * thickP}
              stroke={CLAUDE_BRAND}
              strokeWidth={6}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Phase 3 — data packets traveling along the API line */}
        {packetOpacity > 0 && (
          <g filter="url(#packetGlow)">
            {packetOffsets.map((offset, i) => {
              const px = CLAUDE_CX + (SERVER_CX - CLAUDE_CX) * offset;
              const py = CLAUDE_CY + (SERVER_CY - CLAUDE_CY) * offset;
              return (
                <circle
                  key={`packet-${i}`}
                  cx={px}
                  cy={py}
                  r={9}
                  fill={ACCENT_GLOW}
                  opacity={packetOpacity}
                />
              );
            })}
          </g>
        )}
      </svg>

      {/* ── Claude center hub ── */}
      <div
        style={{
          position: "absolute",
          left: CLAUDE_CX - CLAUDE_R,
          top: CLAUDE_CY - CLAUDE_R,
          width: CLAUDE_R * 2,
          height: CLAUDE_R * 2,
          borderRadius: "50%",
          backgroundColor: "#FFFFFF",
          border: `6px solid ${CLAUDE_BRAND}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          boxShadow: `0 18px 60px ${CLAUDE_BRAND}88, 0 0 0 1px rgba(0,0,0,0.04)`,
          opacity: claudeP,
          transform: `scale(${claudeP})`,
        }}
      >
        <Img
          src={staticFile("logo/claude.png")}
          style={{ width: 96, height: 96, objectFit: "contain" }}
        />
        <div style={{ fontSize: 18, fontWeight: 800, color: "#1A1A1A" }}>
          Claude
        </div>
      </div>

      {/* ── Phase 1 generic app icons (squircles, persist faded into phase 3) ── */}
      {PHASE1_APPS.map((app, i) => (
        <div
          key={`app-${i}`}
          style={{
            position: "absolute",
            left: app.cx - 55,
            top: app.cy - 55,
            width: 110,
            height: 110,
            borderRadius: 24,
            backgroundColor: app.brand,
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 46,
            fontWeight: 900,
            letterSpacing: -1,
            boxShadow: `0 12px 32px ${app.brand}55, 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.25)`,
            opacity: appP[i] * phase1DimP,
            transform: `scale(${appP[i]})`,
          }}
        >
          {app.label}
        </div>
      ))}

      {/* ── Phase 3 — Server / Code icon ── */}
      <div
        style={{
          position: "absolute",
          left: SERVER_CX - 70,
          top: SERVER_CY - 70,
          width: 140,
          height: 140,
          borderRadius: 26,
          backgroundColor: "#1E293B",
          border: `3px solid ${CLAUDE_BRAND}`,
          color: "#FFFFFF",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          boxShadow: `0 14px 40px ${CLAUDE_BRAND}77, 0 0 0 1px rgba(0,0,0,0.1)`,
          opacity: serverP,
          transform: `scale(${serverP})`,
        }}
      >
        {/* Mini server SVG (two rack units with status LEDs) */}
        <svg width="64" height="60" viewBox="0 0 64 60">
          <rect x="8" y="8" width="48" height="18" rx="3" fill="#FFFFFF" />
          <circle cx="14" cy="17" r="2.4" fill={CLAUDE_BRAND} />
          <rect x="22" y="13" width="26" height="2.4" rx="1.2" fill="#94A3B8" />
          <rect x="22" y="18" width="18" height="2.4" rx="1.2" fill="#94A3B8" />

          <rect x="8" y="32" width="48" height="18" rx="3" fill="#FFFFFF" />
          <circle cx="14" cy="41" r="2.4" fill={CLAUDE_BRAND} />
          <rect x="22" y="37" width="26" height="2.4" rx="1.2" fill="#94A3B8" />
          <rect x="22" y="42" width="18" height="2.4" rx="1.2" fill="#94A3B8" />
        </svg>
        <div
          style={{
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 1.4,
            textTransform: "uppercase",
          }}
        >
          API Server
        </div>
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
            fontSize: 26,
            fontWeight: 700,
            color: SOFT_INK,
            lineHeight: 1.4,
          }}
        >
          Consumer-facing integrations{" "}
          <span style={{ color: INK, fontWeight: 800 }}>
            remain limited.
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
