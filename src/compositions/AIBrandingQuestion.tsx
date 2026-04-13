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

// ─── Data ────────────────────────────────────────────────────────────────────

const AI_TOOLS = [
  { name: "ChatGPT", sub: "by OpenAI",    brand: "#10A37F", logo: "logo/chat-gpt.png" },
  { name: "Claude",  sub: "by Anthropic", brand: "#D97757", logo: "logo/claude.png" },
  { name: "Gemini",  sub: "by Google",    brand: "#8E7BEF", logo: "logo/google-gemini.png" },
];

// ─── Timeline (frames @ 30 fps) ──────────────────────────────────────────────

const LOGO_STAGGER     = 22;
const FIRST_LOGO_AT    = 10;
const LOGOS_SETTLED    = FIRST_LOGO_AT + LOGO_STAGGER * AI_TOOLS.length + 25;
const Q1_START         = LOGOS_SETTLED;
const Q2_START         = Q1_START + 45;
const DESATURATE_START = Q2_START + 30;

// ─── Lower-third layout constants ────────────────────────────────────────────
//
//  ┌──────────────────────────────────── 1920px ────────────────────────────┐
//  │                                                                        │
//  │            ← speaker video fills the top ~72% of the frame →          │
//  │                                                                        │
//  ├──────────────── frosted strip (290px tall) ────────────────────────────┤
//  │  [ChatGPT card]   [Claude card]   [Gemini card]   ← cards (top=264px) │
//  │     [?]              [?]             [?]           ← question marks    │
//  │      are they actually different from each other?  ← Q1               │
//  │            Or is it just  branding?                ← Q2               │
//  └────────────────────────────────────────────────────────────────────────┘
//
//  All bottom values are distances from the bottom edge of the 1080px canvas.
//  Card stack height = 110 (card) + 8 (gap) + 38 (?) = 156px
//  Card top sits at CARDS_BOTTOM + 156 = 264px → STRIP_HEIGHT must be > 264px.

const STRIP_HEIGHT = 340;   // px — snug around all card boxes + larger cards
const CARDS_BOTTOM = 128;   // px — bottom edge of the "?" mark row
const Q1_BOTTOM    = 68;    // px — baseline of question 1 text
const Q2_BOTTOM    = 18;    // px — baseline of question 2 text

// ─── Logo Card ───────────────────────────────────────────────────────────────

const LogoCard: React.FC<{
  tool: (typeof AI_TOOLS)[0];
  delay: number;
  desaturate: number;
}> = ({ tool, delay, desaturate }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame,
    fps,
    delay,
    config: { damping: 14, stiffness: 160 },
  });

  const questionOpacity = interpolate(desaturate, [0, 0.5, 1], [0, 0, 1]);
  const questionScale   = interpolate(
    desaturate,
    [0.6, 1],
    [0.5, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        opacity: progress,
        transform: `scale(${progress}) translateY(${(1 - progress) * 28}px)`,
      }}
    >
      {/* ── Card ── */}
      <div
        style={{
          width: 320,
          height: 148,
          backgroundColor: "#FFFFFF",
          borderRadius: 14,
          borderTop: `4px solid ${tool.brand}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          filter: `saturate(${1 - desaturate * 0.9}) brightness(${1 - desaturate * 0.07})`,
          boxShadow: "0 4px 20px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.05)",
        }}
      >
        <Img
          src={staticFile(tool.logo)}
          style={{ width: 52, height: 52, objectFit: "contain" }}
        />
        <div
          style={{
            color: "#1A1A1A",
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: "-0.4px",
          }}
        >
          {tool.name}
        </div>
        <div style={{ color: "#888888", fontSize: 18 }}>{tool.sub}</div>
      </div>

      {/* ── "?" below the card in brand color ── */}
      <div
        style={{
          fontSize: 38,
          fontWeight: 900,
          color: tool.brand,
          lineHeight: 1,
          opacity: questionOpacity,
          transform: `scale(${questionScale})`,
          textShadow: `0 3px 16px ${tool.brand}55`,
        }}
      >
        ?
      </div>
    </div>
  );
};

// ─── Main Composition ─────────────────────────────────────────────────────────

export const AIBrandingQuestion: React.FC = () => {
  const frame = useCurrentFrame();

  const desaturate = interpolate(
    frame,
    [DESATURATE_START, DESATURATE_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Strip slides up from off-screen on the very first frames
  const stripY = interpolate(frame, [0, 18], [STRIP_HEIGHT, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const q1Opacity = interpolate(frame, [Q1_START, Q1_START + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const q1Y = interpolate(frame, [Q1_START, Q1_START + 22], [16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const q2Opacity = interpolate(frame, [Q2_START, Q2_START + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const q2Y = interpolate(frame, [Q2_START, Q2_START + 22], [16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    // Transparent canvas — the speaker's video sits behind this overlay
    <AbsoluteFill style={{ fontFamily: "Inter, sans-serif" }}>

      {/* ── Sound effects ── */}

      {/* Strip slides up */}


      {/* Card pop — one per tool, staggered */}
      {AI_TOOLS.map((_, i) => (
        <Sequence key={i} from={FIRST_LOGO_AT + i * LOGO_STAGGER} durationInFrames={20}>
          <Audio src={staticFile("sfx/card-pop.wav")} volume={0.65} />
        </Sequence>
      ))}


      {/* Q2 text swooshes in */}


      {/* "?" question marks slam in */}

      {/* ── Frosted lower-third backdrop ── */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: STRIP_HEIGHT,
          background: "rgba(245, 247, 250, 0.93)",
          backdropFilter: "blur(16px)",
          borderTop: "1.5px solid rgba(255, 255, 255, 0.7)",
          transform: `translateY(${stripY}px)`,
        }}
      />

      {/* ── Cards row ── */}
      <div
        style={{
          position: "absolute",
          bottom: CARDS_BOTTOM,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 42,
        }}
      >
        {AI_TOOLS.map((tool, i) => (
          <LogoCard
            key={tool.name}
            tool={tool}
            delay={FIRST_LOGO_AT + i * LOGO_STAGGER}
            desaturate={desaturate}
          />
        ))}
      </div>

      {/* ── Question 1 ── */}
      <div
        style={{
          position: "absolute",
          bottom: Q1_BOTTOM,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: q1Opacity,
          transform: `translateY(${q1Y}px)`,
        }}
      >
        <span style={{ color: "#555555", fontSize: 34, fontWeight: 400 }}>
          are they actually{" "}
          <span style={{ color: "#111111", fontWeight: 700, fontSize: 34 }}>different</span>{" "}
          from each other?
        </span>
      </div>

      {/* ── Question 2 ── */}
      <div
        style={{
          position: "absolute",
          bottom: Q2_BOTTOM,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: q2Opacity,
          transform: `translateY(${q2Y}px)`,
        }}
      >
        <span style={{ color: "#777777", fontSize: 34 }}>
          Or is it just{" "}
          <span style={{ color: "#D97757", fontWeight: 800, fontSize: 40 }}>
            branding?
          </span>
        </span>
      </div>

    </AbsoluteFill>
  );
};
