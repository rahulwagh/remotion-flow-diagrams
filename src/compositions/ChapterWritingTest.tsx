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

const BG       = "#FAFBFC";
const INK      = "#1A1A1A";
const SOFT_INK = "#5C5C5C";
const RULE     = "#1A1A1A";

// ─── Tools (with pre-computed center x for the arrows) ──────────────────────
//
// 3 logos, circle width 96, gap 80, centered → total span 448 → left edge 736
//   Claude  center = 736 + 48              = 784
//   Gemini  center = 784 + 96 + 80         = 960
//   ChatGPT center = 960 + 96 + 80         = 1136

const TOOLS = [
  { name: "Claude",  brand: "#D97757", logo: "logo/claude.png",        cx: 784  },
  { name: "Gemini",  brand: "#8E7BEF", logo: "logo/google-gemini.png", cx: 960  },
  { name: "ChatGPT", brand: "#10A37F", logo: "logo/chat-gpt.png",      cx: 1136 },
];

// ─── Timeline ────────────────────────────────────────────────────────────────

const TITLE_S   = 22;
const RULE_S    = 56;   const RULE_E = 96;
const LOGO_S    = 110;
const LOGO_GAP  = 14;
const ARROW_S   = 168;  // arrows draw after logos settle
const ARROW_GAP = 8;    // quick stagger
const ARROW_DUR = 14;   // each arrow draws fast

export const CHAPTER_WRITING_TEST_TOTAL_FRAMES = 320;

// ─── AnimatedPath (stroke-dashoffset reveal) ────────────────────────────────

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

// Vertical arrow (shaft + V arrowhead) compound path — draws top → tip → V
const arrowPath = (cx: number) => {
  const top      = 778;   // shaft start y
  const tip      = 858;   // arrow tip y (just above logo circle top at ~870)
  const halfHead = 14;    // arrowhead half-width
  const headBack = 18;    // arrowhead vertical reach
  return (
    `M ${cx} ${top} L ${cx} ${tip} ` +
    `M ${cx - halfHead} ${tip - headBack} L ${cx} ${tip} L ${cx + halfHead} ${tip - headBack}`
  );
};

// ─── Main ────────────────────────────────────────────────────────────────────

export const ChapterWritingTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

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

  // Logo springs (staggered)
  const logoP = TOOLS.map((_, i) =>
    spring({
      frame,
      fps,
      delay: LOGO_S + i * LOGO_GAP,
      config: { damping: 14, stiffness: 150 },
    })
  );

  return (
    <AbsoluteFill
      style={{ backgroundColor: BG, fontFamily: "Inter, sans-serif" }}
    >
      {/* ── Sound effects: logo pops + arrow ticks ── */}
      {TOOLS.map((_, i) => (
        <Sequence
          key={`logo-sfx-${i}`}
          from={LOGO_S + i * LOGO_GAP}
          durationInFrames={20}
        >
          <Audio src={staticFile("sfx/card-pop.wav")} volume={0.28} />
        </Sequence>
      ))}
      {TOOLS.map((_, i) => (
        <Sequence
          key={`arrow-sfx-${i}`}
          from={ARROW_S + i * ARROW_GAP}
          durationInFrames={16}
        >
          <Audio src={staticFile("sfx/card-pop.wav")} volume={0.22} />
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
          Writing Test
        </div>

        {/* Horizontal rule — draws from center outward */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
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
      </div>

      {/* ── Quick brand-colored arrows above each logo ── */}
      <svg
        style={{ position: "absolute", inset: 0 }}
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
      >
        {TOOLS.map((tool, i) => (
          <AnimatedPath
            key={`arrow-${tool.name}`}
            d={arrowPath(tool.cx)}
            color={tool.brand}
            strokeWidth={6}
            startFrame={ARROW_S + i * ARROW_GAP}
            endFrame={ARROW_S + i * ARROW_GAP + ARROW_DUR}
          />
        ))}
      </svg>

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
