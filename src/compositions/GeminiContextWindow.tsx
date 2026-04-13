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

// ─── Brand ────────────────────────────────────────────────────────────────────

const BRAND    = "#4285F4";   // Google / Gemini blue
const DARK     = "#1A1A1A";
const CONTRAST = "#F59E0B";   // amber — used for the coherence caveat

// ─── Layout (from route-web-flow skill) ───────────────────────────────────────

const SOURCE_X = 160;
const SOURCE_Y = 540;
const MID1_X   = 560;
const MID1_Y   = 540;
const MID2_X   = 1040;
const MID2_Y   = 540;
const DEST_X   = 1560;

// 3 destinations → y = 260, 540, 820
const DESTS = [
  { label: "Forgets Mid-context", sub: "Deep details slip away",     y: 260 },
  { label: "Coherence Drift",     sub: "Long chains lose the thread", y: 540 },
  { label: "Inconsistent Recall", sub: "Citations vary run-to-run",   y: 820 },
];

// ─── Timeline (from route-web-flow skill) ─────────────────────────────────────

const SOURCE_IN  = 18;
const ROUTE1_S   = 28;   const ROUTE1_E  = 56;
const M1_IN      = 52;
const CONTENT1_S = 68;
const ROUTE2_S   = 90;   const ROUTE2_E  = 118;
const M2_IN      = 114;
const CONTENT2_S = 130;
const BRANCH_S   = 152;
const DEST_IN    = 200;
const CTA_S      = 222;

export const GEMINI_CONTEXT_TOTAL_FRAMES = 310;

// ─── Bezier control-point helper ──────────────────────────────────────────────

const cp = (x1: number, x2: number) => Math.round((x1 + x2) / 2);

// ─── AnimatedPath (verbatim from skill) ───────────────────────────────────────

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

// ─── TokenGrid — pops in one chip at a time ───────────────────────────────────

const TOKEN_LABELS = ["1M", "tok", "ens", "Gem", "ini", "1.5", "Pro", "ctx", "max"];

const TokenGrid: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tokens = TOKEN_LABELS.map((_, i) =>
    spring({ frame, fps, delay: startFrame + i * 7, config: { damping: 15, stiffness: 220 } })
  );

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14, width: 230 }}>
      {tokens.map((p, i) => (
        <div
          key={i}
          style={{
            width: 62,
            height: 28,
            backgroundColor: i === 0 ? BRAND : `${BRAND}20`,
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
          {TOKEN_LABELS[i]}
        </div>
      ))}
    </div>
  );
};

// ─── WordLines — lines grow left-to-right simulating text ────────────────────

const WORD_TARGETS = [94, 78, 96, 68, 88, 58]; // wider than Claude/ChatGPT — larger window

const WordLines: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame();

  const widths = WORD_TARGETS.map((w, i) =>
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

export const GeminiContextWindow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Header fade-in
  const headerP = interpolate(frame, [0, 26], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Source node spring
  const sourceP = spring({ frame, fps, delay: SOURCE_IN, config: { damping: 14, stiffness: 130 } });

  // Milestone springs
  const m1P = spring({ frame, fps, delay: M1_IN, config: { damping: 14, stiffness: 140 } });
  const m2P = spring({ frame, fps, delay: M2_IN, config: { damping: 14, stiffness: 140 } });

  // Destination springs (staggered)
  const destP = DESTS.map((_, i) =>
    spring({ frame, fps, delay: DEST_IN + i * 14, config: { damping: 14, stiffness: 130 } })
  );

  // Junction dot opacities
  const branchDotP = DESTS.map((_, i) =>
    interpolate(frame, [BRANCH_S + i * 12 + 26, BRANCH_S + i * 12 + 32], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    })
  );

  // Branch-origin dot
  const originDotP = interpolate(frame, [BRANCH_S, BRANCH_S + 8], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // CTA
  const ctaP = interpolate(frame, [CTA_S, CTA_S + 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Route paths
  const route1   = `M ${SOURCE_X},${SOURCE_Y} C ${cp(SOURCE_X,MID1_X)},${SOURCE_Y} ${cp(SOURCE_X,MID1_X)},${MID1_Y} ${MID1_X},${MID1_Y}`;
  const route2   = `M ${MID1_X},${MID1_Y} C ${cp(MID1_X,MID2_X)},${MID1_Y} ${cp(MID1_X,MID2_X)},${MID2_Y} ${MID2_X},${MID2_Y}`;
  const branches = DESTS.map(d =>
    `M ${MID2_X},${MID2_Y} C ${cp(MID2_X,DEST_X)},${MID2_Y} ${cp(MID2_X,DEST_X)},${d.y} ${DEST_X},${d.y}`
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
          Gemini 1.5 Pro — Context Window
        </div>
        <div style={{ fontSize: 44, fontWeight: 800, color: DARK, letterSpacing: "-0.5px" }}>
          1 million tokens.{" "}
          <span style={{ color: BRAND }}>Coherence not guaranteed.</span>
        </div>
      </div>

      {/* ── SVG routes (glow + main) ── */}
      <svg
        style={{ position: "absolute", inset: 0 }}
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
      >
        <defs>
          <filter id="gemGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Glow pass */}
        <g filter="url(#gemGlow)">
          <AnimatedPath d={route1} color={BRAND} strokeWidth={10} startFrame={ROUTE1_S} endFrame={ROUTE1_E} opacity={0.18} />
          <AnimatedPath d={route2} color={BRAND} strokeWidth={10} startFrame={ROUTE2_S} endFrame={ROUTE2_E} opacity={0.18} />
          {branches.map((b, i) => (
            <AnimatedPath key={i} d={b} color={BRAND} strokeWidth={10}
              startFrame={BRANCH_S + i * 12} endFrame={BRANCH_S + i * 12 + 32} opacity={0.18} />
          ))}
        </g>

        {/* Main lines */}
        <AnimatedPath d={route1} color={BRAND} strokeWidth={3.5} startFrame={ROUTE1_S} endFrame={ROUTE1_E} />
        <AnimatedPath d={route2} color={BRAND} strokeWidth={3.5} startFrame={ROUTE2_S} endFrame={ROUTE2_E} />
        {branches.map((b, i) => (
          <AnimatedPath key={i} d={b} color={BRAND} strokeWidth={3.5}
            startFrame={BRANCH_S + i * 12} endFrame={BRANCH_S + i * 12 + 32} />
        ))}

        {/* Branch-origin dot at MID2 */}
        <circle cx={MID2_X} cy={MID2_Y} r={8} fill={BRAND} opacity={originDotP * 0.75} />

        {/* Junction dots at destinations */}
        {DESTS.map((d, i) => (
          <circle key={i} cx={DEST_X} cy={d.y} r={7} fill={BRAND} opacity={branchDotP[i] * 0.85} />
        ))}
      </svg>

      {/* ── Source node: Gemini logo ── */}
      <div style={{
        position: "absolute",
        left:   SOURCE_X - 60,
        top:    SOURCE_Y - 60,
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
        opacity: sourceP,
        transform: `scale(${sourceP})`,
      }}>
        <Img
          src={staticFile("logo/google-gemini.png")}
          style={{ width: 52, height: 52, objectFit: "contain" }}
        />
        <div style={{ fontSize: 13, fontWeight: 700, color: DARK }}>Gemini</div>
      </div>

      {/* ── M1 Card: 1,000,000 tokens ── */}
      <div style={{
        position: "absolute",
        left: MID1_X - 160,
        top:  MID1_Y - 110,
        width: 320,
        opacity: m1P,
        transform: `scale(${0.88 + m1P * 0.12})`,
      }}>
        <div style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 18,
          borderTop: `5px solid ${BRAND}`,
          padding: "22px 26px",
          boxShadow: "0 6px 28px rgba(0,0,0,0.09), 0 0 0 1px rgba(0,0,0,0.05)",
        }}>
          <div style={{
            fontSize: 13, fontWeight: 700, color: BRAND,
            letterSpacing: 2, textTransform: "uppercase", marginBottom: 6,
          }}>
            Context Window
          </div>
          <div style={{ fontSize: 34, fontWeight: 800, color: DARK, letterSpacing: "-0.5px" }}>
            1,000,000
          </div>
          <div style={{ fontSize: 20, color: "#888888", marginBottom: 4 }}>tokens — Gemini 1.5 Pro</div>
          <TokenGrid startFrame={CONTENT1_S} />
        </div>
      </div>

      {/* ── M2 Card: ≈750,000 words ── */}
      <div style={{
        position: "absolute",
        left: MID2_X - 160,
        top:  MID2_Y - 125,
        width: 320,
        opacity: m2P,
        transform: `scale(${0.88 + m2P * 0.12})`,
      }}>
        <div style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 18,
          borderTop: `5px solid ${BRAND}`,
          padding: "22px 26px",
          boxShadow: "0 6px 28px rgba(0,0,0,0.09), 0 0 0 1px rgba(0,0,0,0.05)",
        }}>
          <div style={{
            fontSize: 13, fontWeight: 700, color: BRAND,
            letterSpacing: 2, textTransform: "uppercase", marginBottom: 6,
          }}>
            In plain language
          </div>
          <div style={{ fontSize: 34, fontWeight: 800, color: DARK, letterSpacing: "-0.5px" }}>
            ≈ 750,000
          </div>
          <div style={{ fontSize: 20, color: "#888888", marginBottom: 2 }}>words · ~2,500 pages</div>
          <WordLines startFrame={CONTENT2_S} />
        </div>
      </div>

      {/* ── Destination cards with page icon ── */}
      {DESTS.map((d, i) => (
        <div key={i} style={{
          position: "absolute",
          left:   DEST_X - 175,
          top:    d.y - 82,
          width:  350,
          opacity: destP[i],
          transform: `scale(${0.88 + destP[i] * 0.12})`,
        }}>
          {/* Page icon above card */}
          <div style={{ paddingLeft: 22, marginBottom: 10 }}>
            <div style={{
              width: 36,
              height: 44,
              backgroundColor: "#FFFFFF",
              borderRadius: 5,
              border: `2px solid ${BRAND}`,
              position: "relative",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 4,
              padding: "6px 7px",
              boxShadow: `0 2px 10px ${BRAND}22`,
            }}>
              {/* Folded corner */}
              <div style={{
                position: "absolute", top: 0, right: 0,
                width: 10, height: 10,
                background: `linear-gradient(225deg, ${BRAND} 50%, #FFFFFF 50%)`,
                borderRadius: "0 3px 0 0",
              }} />
              {[70, 55, 65].map((w, li) => (
                <div key={li} style={{
                  height: 3, width: `${w}%`,
                  backgroundColor: `${BRAND}55`,
                  borderRadius: 2,
                }} />
              ))}
            </div>
          </div>

          {/* Card body */}
          <div style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            borderLeft: `6px solid ${BRAND}`,
            padding: "20px 26px",
            boxShadow: "0 4px 24px rgba(0,0,0,0.09), 0 0 0 1px rgba(0,0,0,0.05)",
          }}>
            <div style={{ fontSize: 30, fontWeight: 700, color: DARK, marginBottom: 7 }}>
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
        <span style={{ fontSize: 26, color: "#999999" }}>
          Matches Claude on paper —{" "}
          <span style={{
            color: "#FFFFFF",
            fontWeight: 800,
            backgroundColor: CONTRAST,
            padding: "3px 16px",
            borderRadius: 8,
          }}>
            but very long-context tasks can still lose coherence.
          </span>
        </span>
      </div>

    </AbsoluteFill>
  );
};
