import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ─── Palette ─────────────────────────────────────────────────────────────────

const BG           = "#FAFBFC";
const INK          = "#1A1A1A";
const POPPY        = "#E63946";   // hand-drawn arrow + winner annotation
const CLAUDE_BRAND = "#D97757";
const GEMINI_BRAND = "#8E7BEF";
const GPT_BRAND    = "#10A37F";
const DOCK_BG      = "rgba(255, 255, 255, 0.92)";

// ─── Layout ──────────────────────────────────────────────────────────────────

const DOCK_W      = 780;
const DOCK_H      = 170;
const DOCK_BOTTOM = 90;
const DOCK_LEFT   = (1920 - DOCK_W) / 2;

const ICON      = 110;          // base icon container size
const MAG_SCALE = 1.55;         // Claude magnification target
const MAG_LIFT  = 70;           // Claude visual lift in px
const ICON_BOT  = 110;          // icon bottom inside dock

// Icon center x's
const CHATGPT_CX = 760;
const CLAUDE_CX  = 960;
const GEMINI_CX  = 1160;

// ─── Timeline ────────────────────────────────────────────────────────────────

const TITLE_S    = 0;
const DOCK_S     = 32;
const ICON_BASE  = 70;
const ICON_GAP   = 14;
const MAGNIFY_S  = 124;
const MAGNIFY_E  = 158;
const ARROW_S    = 168;
const ARROW_E    = 218;
const LABEL_S    = 216;

export const LONG_CONTEXT_DOCK_TOTAL_FRAMES = 360;

// ─── AnimatedPath (stroke-dashoffset hand-drawn reveal) ──────────────────────

const AnimatedPath: React.FC<{
  d: string;
  color: string;
  strokeWidth: number;
  startFrame: number;
  endFrame: number;
}> = ({ d, color, strokeWidth, startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <path
      d={d}
      stroke={color}
      strokeWidth={strokeWidth}
      fill="none"
      pathLength={1}
      strokeDasharray="1"
      strokeDashoffset={1 - progress}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
};

// ─── IconBubble — squircle dock icon ─────────────────────────────────────────

const IconBubble: React.FC<{
  cx: number;
  size: number;
  scale: number;
  liftPx: number;
  logo: string;
  ring: string;
  winner?: boolean;
}> = ({ cx, size, scale, liftPx, logo, ring, winner }) => {
  return (
    <div
      style={{
        position: "absolute",
        left: cx - size / 2,
        bottom: ICON_BOT,
        width: size,
        height: size,
        transformOrigin: "center bottom",
        transform: `translateY(${-liftPx}px) scale(${scale})`,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 24,
          backgroundColor: "#FFFFFF",
          border: `3px solid ${ring}`,
          boxShadow: winner
            ? `0 18px 44px ${ring}66, 0 0 0 1px ${ring}33`
            : "0 6px 22px rgba(0,0,0,0.10), 0 0 0 1px rgba(0,0,0,0.05)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Img
          src={staticFile(logo)}
          style={{ width: "62%", height: "62%", objectFit: "contain" }}
        />
      </div>
    </div>
  );
};

// ─── Main ────────────────────────────────────────────────────────────────────

export const LongContextDockChoice: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Title fade
  const eyebrowP = interpolate(frame, [TITLE_S, TITLE_S + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleP = interpolate(frame, [TITLE_S + 12, TITLE_S + 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Dock slide-up
  const dockP = spring({
    frame,
    fps,
    delay: DOCK_S,
    config: { damping: 16, stiffness: 110 },
  });

  // Icon springs (in order: ChatGPT → Gemini → Claude)
  const chatgptP = spring({
    frame,
    fps,
    delay: ICON_BASE,
    config: { damping: 14, stiffness: 160 },
  });
  const geminiP = spring({
    frame,
    fps,
    delay: ICON_BASE + ICON_GAP,
    config: { damping: 14, stiffness: 160 },
  });
  const claudeP = spring({
    frame,
    fps,
    delay: ICON_BASE + ICON_GAP * 2,
    config: { damping: 14, stiffness: 160 },
  });

  // Claude magnification
  const magP = interpolate(frame, [MAGNIFY_S, MAGNIFY_E], [1, MAG_SCALE], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const liftP = interpolate(frame, [MAGNIFY_S, MAGNIFY_E], [0, MAG_LIFT], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Glow under Claude after magnification
  const glowP = interpolate(
    frame,
    [MAGNIFY_S + 8, MAGNIFY_E + 18],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Running dots fade in
  const dotsP = interpolate(frame, [100, 130], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Hand-drawn label
  const labelP = spring({
    frame,
    fps,
    delay: LABEL_S,
    config: { damping: 13, stiffness: 150 },
  });

  // Arrowhead reveal (after path completes)
  const headP = interpolate(frame, [ARROW_E - 6, ARROW_E + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── Hand-drawn arrow path: starts upper-right, wavy curve down to Claude ──
  const arrowD =
    "M 1340 460 " +
    "C 1330 520 1290 540 1260 580 " +
    "S 1190 660 1150 700 " +
    "S 1050 770 990 815";

  // Arrowhead V at the tip (990, 815)
  const headD =
    "M 990 815 L 1024 798 " +
    "M 990 815 L 1004 776";

  return (
    <AbsoluteFill
      style={{ backgroundColor: BG, fontFamily: "Inter, sans-serif" }}
    >
      {/* ── Sound effects ── */}
      <Sequence from={ICON_BASE} durationInFrames={20}>
        <Audio src={staticFile("sfx/card-pop.wav")} volume={0.32} />
      </Sequence>
      <Sequence from={ICON_BASE + ICON_GAP} durationInFrames={20}>
        <Audio src={staticFile("sfx/card-pop.wav")} volume={0.32} />
      </Sequence>
      <Sequence from={ICON_BASE + ICON_GAP * 2} durationInFrames={20}>
        <Audio src={staticFile("sfx/card-pop.wav")} volume={0.32} />
      </Sequence>
      <Sequence from={MAGNIFY_S} durationInFrames={20}>
        <Audio src={staticFile("sfx/card-pop.wav")} volume={0.55} />
      </Sequence>

      {/* ── Title ── */}
      <div
        style={{
          position: "absolute",
          top: 110,
          left: 0,
          right: 0,
          textAlign: "center",
        }}
      >
        <div
          style={{
            opacity: eyebrowP,
            transform: `translateY(${(1 - eyebrowP) * -8}px)`,
            fontSize: 16,
            fontWeight: 800,
            color: CLAUDE_BRAND,
            letterSpacing: 4,
            textTransform: "uppercase",
            marginBottom: 14,
          }}
        >
          Verdict — Long Context
        </div>
        <div
          style={{
            opacity: titleP,
            transform: `translateY(${(1 - titleP) * 12}px)`,
            fontSize: 50,
            fontWeight: 800,
            color: INK,
            letterSpacing: "-0.8px",
            maxWidth: 1500,
            margin: "0 auto",
            lineHeight: 1.2,
          }}
        >
          For long contextual tasks, I’d{" "}
          <span style={{ color: CLAUDE_BRAND }}>rather pick Claude</span>{" "}
          over Gemini or ChatGPT.
        </div>
      </div>

      {/* ── Dock pill ── */}
      <div
        style={{
          position: "absolute",
          left: DOCK_LEFT,
          bottom: DOCK_BOTTOM,
          width: DOCK_W,
          height: DOCK_H,
          borderRadius: 36,
          backgroundColor: DOCK_BG,
          boxShadow:
            "0 24px 60px rgba(0,0,0,0.14), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.85)",
          opacity: dockP,
          transform: `translateY(${(1 - dockP) * 90}px)`,
        }}
      />

      {/* ── Glow halo under Claude ── */}
      <div
        style={{
          position: "absolute",
          left: CLAUDE_CX - 130,
          bottom: DOCK_BOTTOM + 38,
          width: 260,
          height: 90,
          borderRadius: "50%",
          background: `radial-gradient(closest-side, ${CLAUDE_BRAND}66, transparent)`,
          opacity: glowP * 0.95,
          filter: "blur(10px)",
          pointerEvents: "none",
        }}
      />

      {/* ── Dock icons ── */}
      <IconBubble
        cx={CHATGPT_CX}
        size={ICON}
        scale={chatgptP}
        liftPx={0}
        logo="logo/chat-gpt.png"
        ring={GPT_BRAND}
      />
      <IconBubble
        cx={GEMINI_CX}
        size={ICON}
        scale={geminiP}
        liftPx={0}
        logo="logo/google-gemini.png"
        ring={GEMINI_BRAND}
      />
      <IconBubble
        cx={CLAUDE_CX}
        size={ICON}
        scale={claudeP * magP}
        liftPx={liftP}
        logo="logo/claude.png"
        ring={CLAUDE_BRAND}
        winner
      />

      {/* ── Running indicator dots (under non-active apps) ── */}
      <div
        style={{
          position: "absolute",
          left: CHATGPT_CX - 3,
          bottom: 96,
          width: 6,
          height: 6,
          borderRadius: "50%",
          backgroundColor: "#5C5C5C",
          opacity: dotsP * 0.55,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: GEMINI_CX - 3,
          bottom: 96,
          width: 6,
          height: 6,
          borderRadius: "50%",
          backgroundColor: "#5C5C5C",
          opacity: dotsP * 0.55,
        }}
      />

      {/* ── Hand-drawn arrow ── */}
      <svg
        style={{ position: "absolute", inset: 0 }}
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
      >
        <AnimatedPath
          d={arrowD}
          color={POPPY}
          strokeWidth={6}
          startFrame={ARROW_S}
          endFrame={ARROW_E}
        />
        <g opacity={headP}>
          <path
            d={headD}
            stroke={POPPY}
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
          />
        </g>
      </svg>

      {/* ── Handwritten "Best long-context recall" label ── */}
      <div
        style={{
          position: "absolute",
          left: 1240,
          top: 380,
          opacity: labelP,
          transform: `rotate(-7deg) scale(${0.82 + labelP * 0.18})`,
          transformOrigin: "left center",
        }}
      >
        <div
          style={{
            fontSize: 38,
            fontWeight: 800,
            fontStyle: "italic",
            color: POPPY,
            letterSpacing: "-0.5px",
            whiteSpace: "nowrap",
            textShadow: "0 2px 0 rgba(230, 57, 70, 0.12)",
          }}
        >
          Best long-context recall ✓
        </div>
      </div>
    </AbsoluteFill>
  );
};
