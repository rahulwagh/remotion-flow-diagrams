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

const BG       = "#FAFBFC";   // very light off-white
const INK      = "#1A1A1A";
const SOFT_INK = "#5C5C5C";
const RULE     = "#1A1A1A";

// Brand colors for the three logos at the bottom
const TOOLS = [
  { name: "Claude",  brand: "#D97757", logo: "logo/claude.png"        },
  { name: "Gemini",  brand: "#8E7BEF", logo: "logo/google-gemini.png" },
  { name: "ChatGPT", brand: "#10A37F", logo: "logo/chat-gpt.png"      },
];

// ─── Timeline ────────────────────────────────────────────────────────────────

const EYEBROW_S = 6;
const TITLE_S   = 22;
const RULE_S    = 56;   const RULE_E = 96;
const SUB_S     = 90;
const LOGO_S    = 130;  // first logo; staggered by 14
const LOGO_GAP  = 14;
const HOLD_END  = 280;

export const CHAPTER_CONTEXT_WINDOW_TOTAL_FRAMES = 300;

// ─── Main ────────────────────────────────────────────────────────────────────

export const ChapterContextWindow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Eyebrow ("CHAPTER")
  const eyebrowP = interpolate(frame, [EYEBROW_S, EYEBROW_S + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Title fade-up
  const titleP = interpolate(frame, [TITLE_S, TITLE_S + 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleY = (1 - titleP) * 18;

  // Horizontal rule — draws from center outward via scaleX
  const ruleP = interpolate(frame, [RULE_S, RULE_E], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtitle fade-in
  const subP = interpolate(frame, [SUB_S, SUB_S + 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Logo springs (staggered)
  const logoP = TOOLS.map((_, i) =>
    spring({
      frame,
      fps,
      delay: LOGO_S + i * LOGO_GAP,
      config: { damping: 14, stiffness: 150 },
    })
  );

  // Subtle vignette / fade hold at the very end
  const fadeOut = interpolate(frame, [HOLD_END, HOLD_END + 20], [1, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        fontFamily: "Inter, sans-serif",
        opacity: fadeOut,
      }}
    >
      {/* ── Sound effects: subtle pop per logo ── */}
      {TOOLS.map((_, i) => (
        <Sequence
          key={`sfx-${i}`}
          from={LOGO_S + i * LOGO_GAP}
          durationInFrames={20}
        >
          <Audio src={staticFile("sfx/card-pop.wav")} volume={0.28} />
        </Sequence>
      ))}

      {/* ── Centered chapter block ── */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          transform: "translateY(-58%)",
          textAlign: "center",
        }}
      >
        {/* Eyebrow: "CHAPTER" */}
        <div
          style={{
            opacity: eyebrowP,
            transform: `translateY(${(1 - eyebrowP) * -8}px)`,
            fontSize: 18,
            fontWeight: 700,
            color: SOFT_INK,
            letterSpacing: 12,
            textTransform: "uppercase",
            marginBottom: 28,
          }}
        >
          Chapter
        </div>

        {/* Big title */}
        <div
          style={{
            opacity: titleP,
            transform: `translateY(${titleY}px)`,
            fontSize: 124,
            fontWeight: 800,
            color: INK,
            letterSpacing: "-2.5px",
            lineHeight: 1.05,
            marginBottom: 38,
          }}
        >
          Context Window
        </div>

        {/* Horizontal rule — draws from center outward */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: 32,
          }}
        >
          <div
            style={{
              width: 520,
              height: 2,
              backgroundColor: RULE,
              transform: `scaleX(${ruleP})`,
              transformOrigin: "center",
              opacity: 0.75,
            }}
          />
        </div>

        {/* Subtitle */}
        <div
          style={{
            opacity: subP,
            transform: `translateY(${(1 - subP) * 10}px)`,
            fontSize: 42,
            fontWeight: 500,
            color: SOFT_INK,
            fontStyle: "italic",
            maxWidth: 1400,
            margin: "0 auto",
            lineHeight: 1.4,
          }}
        >
          In simple words — how much an AI tool can hold in memory at once.
        </div>
      </div>

      {/* ── Bottom: three AI tool logos ── */}
      <div
        style={{
          position: "absolute",
          bottom: 90,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 80,
        }}
      >
        {TOOLS.map((tool, i) => (
          <div
            key={tool.name}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
              opacity: logoP[i],
              transform: `translateY(${(1 - logoP[i]) * 14}px) scale(${0.9 + logoP[i] * 0.1})`,
            }}
          >
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: "50%",
                backgroundColor: "#FFFFFF",
                border: `3px solid ${tool.brand}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 8px 28px ${tool.brand}33, 0 0 0 1px rgba(0,0,0,0.04)`,
              }}
            >
              <Img
                src={staticFile(tool.logo)}
                style={{ width: 50, height: 50, objectFit: "contain" }}
              />
            </div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: SOFT_INK,
                letterSpacing: 1.4,
                textTransform: "uppercase",
              }}
            >
              {tool.name}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
