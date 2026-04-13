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

// ─── Constants ────────────────────────────────────────────────────────────────

const BRAND = "#D97757";
const DARK  = "#1A1A1A";

// ─── Layout ───────────────────────────────────────────────────────────────────

const CLAUDE_X = 160;
const CLAUDE_Y = 540;
const M1_X     = 560;
const M1_Y     = 540;
const M2_X     = 1040;
const M2_Y     = 540;
const DEST_X   = 1560;

const DESTS = [
  { label: "Entire Codebase",  sub: "Paste & analyze all at once",   y: 260 },
  { label: "Legal Contract",   sub: "Clause-by-clause conversation",  y: 540 },
  { label: "Research Paper",   sub: "Full-paper Q&A in one prompt",   y: 820 },
];

// ─── Timeline ─────────────────────────────────────────────────────────────────

const CLAUDE_IN    = 18;
const ROUTE1_S     = 28;   const ROUTE1_E = 56;
const M1_IN        = 52;
const TOKENS_S     = 68;
const ROUTE2_S     = 90;   const ROUTE2_E = 118;
const M2_IN        = 114;
const LINES_S      = 130;
const BRANCH_S     = 152;  // branches staggered +12 each
const DEST_IN      = 200;
const CTA_S        = 222;

export const CLAUDE_CONTEXT_TOTAL_FRAMES = 310;

// ─── AnimatedPath ─────────────────────────────────────────────────────────────

const AnimatedPath: React.FC<{
  d: string;
  color: string;
  strokeWidth: number;
  startFrame: number;
  endFrame: number;
  opacity?: number;
}> = ({ d, color, strokeWidth, startFrame, endFrame, opacity = 1 }) => {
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
      opacity={opacity}
    />
  );
};

// ─── TokenGrid (inside M1 card) ───────────────────────────────────────────────

const TokenGrid: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tokens = Array.from({ length: 9 }, (_, i) =>
    spring({ frame, fps, delay: startFrame + i * 7, config: { damping: 15, stiffness: 220 } })
  );

  const labels = ["200", "K", "tok", "ens", "con", "tex", "t", "win", "dow"];

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14, width: 230 }}>
      {tokens.map((p, i) => (
        <div
          key={i}
          style={{
            width: 62,
            height: 28,
            backgroundColor: i === 0 ? BRAND : `${BRAND}22`,
            borderRadius: 7,
            border: `1.5px solid ${BRAND}55`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 11,
            fontWeight: 700,
            color: i === 0 ? "#FFFFFF" : BRAND,
            opacity: p,
            transform: `scale(${0.7 + p * 0.3})`,
            letterSpacing: 0.3,
          }}
        >
          {labels[i]}
        </div>
      ))}
    </div>
  );
};

// ─── WordLines (inside M2 card) ───────────────────────────────────────────────

const WordLines: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame();

  const targets = [88, 65, 92, 55, 78, 42];
  const widths = targets.map((w, i) =>
    interpolate(frame, [startFrame + i * 11, startFrame + i * 11 + 24], [0, w], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  return (
    <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
      {widths.map((w, i) => (
        <div
          key={i}
          style={{
            height: 9,
            width: `${w}%`,
            backgroundColor: i % 3 === 0 ? `${BRAND}55` : `${BRAND}28`,
            borderRadius: 5,
          }}
        />
      ))}
    </div>
  );
};

// ─── Main composition ─────────────────────────────────────────────────────────

export const ClaudeContextWindow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Header
  const headerP = interpolate(frame, [0, 26], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Claude node
  const claudeP = spring({ frame, fps, delay: CLAUDE_IN, config: { damping: 14, stiffness: 130 } });

  // M1 and M2 card springs
  const m1P = spring({ frame, fps, delay: M1_IN, config: { damping: 14, stiffness: 140 } });
  const m2P = spring({ frame, fps, delay: M2_IN, config: { damping: 14, stiffness: 140 } });

  // Destination card springs
  const destP = DESTS.map((_, i) =>
    spring({ frame, fps, delay: DEST_IN + i * 14, config: { damping: 14, stiffness: 130 } })
  );

  // Junction dots on branches
  const branchDotP = DESTS.map((_, i) =>
    interpolate(frame, [BRANCH_S + i * 12 + 26, BRANCH_S + i * 12 + 32], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    })
  );

  // CTA
  const ctaP = interpolate(frame, [CTA_S, CTA_S + 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // SVG bezier path strings
  const cp1 = Math.round((CLAUDE_X + M1_X) / 2);
  const cp2 = Math.round((M1_X + M2_X) / 2);
  const cp3 = Math.round((M2_X + DEST_X) / 2);

  const route1 = `M ${CLAUDE_X},${CLAUDE_Y} C ${cp1},${CLAUDE_Y} ${cp1},${M1_Y} ${M1_X},${M1_Y}`;
  const route2 = `M ${M1_X},${M1_Y} C ${cp2},${M1_Y} ${cp2},${M2_Y} ${M2_X},${M2_Y}`;
  const branches = DESTS.map(
    (d) => `M ${M2_X},${M2_Y} C ${cp3},${M2_Y} ${cp3},${d.y} ${DEST_X},${d.y}`
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#F5F7FA", fontFamily: "Inter, sans-serif" }}>

      {/* ── Sound effects ── */}
      <Sequence from={M1_IN} durationInFrames={20}>
        <Audio src={staticFile("sfx/card-pop.wav")} volume={0.4} />
      </Sequence>
      <Sequence from={M2_IN} durationInFrames={20}>
        <Audio src={staticFile("sfx/card-pop.wav")} volume={0.4} />
      </Sequence>
      {DESTS.map((_, i) => (
        <Sequence key={i} from={DEST_IN + i * 14} durationInFrames={20}>
          <Audio src={staticFile("sfx/card-pop.wav")} volume={0.35} />
        </Sequence>
      ))}

      {/* ── Header ── */}
      <div style={{
        position: "absolute",
        top: 44, left: 80, right: 80,
        opacity: headerP,
        transform: `translateY(${(1 - headerP) * -14}px)`,
      }}>
        <div style={{
          fontSize: 13, fontWeight: 700, color: BRAND,
          letterSpacing: 3, textTransform: "uppercase", marginBottom: 8,
        }}>
          Claude — Context Window
        </div>
        <div style={{ fontSize: 44, fontWeight: 800, color: DARK, letterSpacing: "-0.5px" }}>
          One prompt.{" "}
          <span style={{ color: BRAND }}>500 pages of context.</span>
        </div>
      </div>

      {/* ── SVG routes ── */}
      <svg
        style={{ position: "absolute", inset: 0 }}
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
      >
        <defs>
          <filter id="ctxGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Glow pass */}
        <g filter="url(#ctxGlow)">
          <AnimatedPath d={route1} color={BRAND} strokeWidth={10}
            startFrame={ROUTE1_S} endFrame={ROUTE1_E} opacity={0.18} />
          <AnimatedPath d={route2} color={BRAND} strokeWidth={10}
            startFrame={ROUTE2_S} endFrame={ROUTE2_E} opacity={0.18} />
          {branches.map((b, i) => (
            <AnimatedPath key={i} d={b} color={BRAND} strokeWidth={10}
              startFrame={BRANCH_S + i * 12} endFrame={BRANCH_S + i * 12 + 32}
              opacity={0.18} />
          ))}
        </g>

        {/* Main lines */}
        <AnimatedPath d={route1} color={BRAND} strokeWidth={3.5}
          startFrame={ROUTE1_S} endFrame={ROUTE1_E} />
        <AnimatedPath d={route2} color={BRAND} strokeWidth={3.5}
          startFrame={ROUTE2_S} endFrame={ROUTE2_E} />
        {branches.map((b, i) => (
          <AnimatedPath key={i} d={b} color={BRAND} strokeWidth={3.5}
            startFrame={BRANCH_S + i * 12} endFrame={BRANCH_S + i * 12 + 32} />
        ))}

        {/* Junction dots at destinations */}
        {DESTS.map((d, i) => (
          <circle key={i} cx={DEST_X} cy={d.y} r={7}
            fill={BRAND} opacity={branchDotP[i] * 0.85} />
        ))}

        {/* Center dot at M2 branch origin */}
        {(() => {
          const p = interpolate(frame, [BRANCH_S, BRANCH_S + 8], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          });
          return <circle cx={M2_X} cy={M2_Y} r={8} fill={BRAND} opacity={p * 0.75} />;
        })()}
      </svg>

      {/* ── Claude node ── */}
      <div style={{
        position: "absolute",
        left:   CLAUDE_X - 60,
        top:    CLAUDE_Y - 60,
        width:  120,
        height: 120,
        borderRadius: "50%",
        backgroundColor: "#FFFFFF",
        border: `5px solid ${BRAND}`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        boxShadow: `0 8px 36px ${BRAND}33, 0 0 0 1px rgba(0,0,0,0.04)`,
        opacity: claudeP,
        transform: `scale(${claudeP})`,
      }}>
        <Img
          src={staticFile("logo/claude.png")}
          style={{ width: 52, height: 52, objectFit: "contain" }}
        />
        <div style={{ fontSize: 13, fontWeight: 700, color: DARK }}>Claude</div>
      </div>

      {/* ── M1 Card: 200,000 tokens ── */}
      <div style={{
        position: "absolute",
        left: M1_X - 160,
        top:  M1_Y - 110,
        width: 320,
        opacity: m1P,
        transform: `scale(${0.88 + m1P * 0.12})`,
      }}>
        <div style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 18,
          borderTop: `5px solid ${BRAND}`,
          padding: "22px 26px",
          boxShadow: `0 6px 28px rgba(0,0,0,0.09), 0 0 0 1px rgba(0,0,0,0.05)`,
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: BRAND,
            letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>
            Context Window
          </div>
          <div style={{ fontSize: 34, fontWeight: 800, color: DARK, letterSpacing: "-0.5px" }}>
            200,000
          </div>
          <div style={{ fontSize: 20, color: "#888888", marginBottom: 4 }}>tokens</div>
          <TokenGrid startFrame={TOKENS_S} />
        </div>
      </div>

      {/* ── M2 Card: 150,000 words ── */}
      <div style={{
        position: "absolute",
        left: M2_X - 160,
        top:  M2_Y - 125,
        width: 320,
        opacity: m2P,
        transform: `scale(${0.88 + m2P * 0.12})`,
      }}>
        <div style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 18,
          borderTop: `5px solid ${BRAND}`,
          padding: "22px 26px",
          boxShadow: `0 6px 28px rgba(0,0,0,0.09), 0 0 0 1px rgba(0,0,0,0.05)`,
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: BRAND,
            letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>
            In plain language
          </div>
          <div style={{ fontSize: 34, fontWeight: 800, color: DARK, letterSpacing: "-0.5px" }}>
            ≈ 150,000
          </div>
          <div style={{ fontSize: 16, color: "#888888", marginBottom: 2 }}>words · ~500 pages</div>
          <WordLines startFrame={LINES_S} />
        </div>
      </div>

      {/* ── Destination cards ── */}
      {DESTS.map((d, i) => (
        <div key={i} style={{
          position: "absolute",
          left:   DEST_X - 175,
          top:    d.y - 82,
          width:  350,
          opacity: destP[i],
          transform: `scale(${0.88 + destP[i] * 0.12})`,
        }}>
          {/* Page icon above the card */}
          <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 10, paddingLeft: 22 }}>
            <div style={{
              width: 36, height: 44,
              backgroundColor: "#FFFFFF",
              borderRadius: 5,
              border: `2px solid ${BRAND}`,
              position: "relative",
              boxShadow: `0 2px 10px ${BRAND}22`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 4,
              padding: "6px 7px",
            }}>
              {/* Folded corner */}
              <div style={{
                position: "absolute", top: 0, right: 0,
                width: 10, height: 10,
                background: `linear-gradient(225deg, ${BRAND} 50%, #FFFFFF 50%)`,
                borderRadius: "0 3px 0 0",
              }} />
              {/* Lines on page */}
              {[70, 55, 65].map((w, li) => (
                <div key={li} style={{
                  height: 3, width: `${w}%`,
                  backgroundColor: `${BRAND}55`,
                  borderRadius: 2,
                }} />
              ))}
            </div>
          </div>

          <div style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            borderLeft: `6px solid ${BRAND}`,
            padding: "20px 26px",
            boxShadow: `0 4px 24px rgba(0,0,0,0.09), 0 0 0 1px rgba(0,0,0,0.05)`,
          }}>
            <div style={{ fontSize: 32, fontWeight: 700, color: DARK, marginBottom: 7 }}>
              {d.label}
            </div>
            <div style={{ fontSize: 19, color: "#AAAAAA" }}>{d.sub}</div>
          </div>
        </div>
      ))}

      {/* ── CTA ── */}
      <div style={{
        position: "absolute",
        bottom: 50, left: 0, right: 0,
        textAlign: "center",
        opacity: ctaP,
        transform: `translateY(${(1 - ctaP) * 16}px)`,
      }}>
        <span style={{ fontSize: 22, color: "#999999" }}>
          Paste an entire codebase, a legal contract, or a research paper —{" "}
          <span style={{ color: DARK, fontWeight: 700 }}>and have a conversation about all of it.</span>
        </span>
      </div>

    </AbsoluteFill>
  );
};
