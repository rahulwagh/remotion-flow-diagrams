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

// ─── Types ────────────────────────────────────────────────────────────────────

type AITool    = { name: string; brand: string; logo: string; y: number };
type Milestone = { label: string; sub: string; winnerIdx: number; y: number };

// ─── Data ─────────────────────────────────────────────────────────────────────

const TOOLS: AITool[] = [
  { name: "ChatGPT", brand: "#10A37F", logo: "logo/chat-gpt.png",     y: 270 },
  { name: "Claude",  brand: "#D97757", logo: "logo/claude.png",        y: 540 },
  { name: "Gemini",  brand: "#8E7BEF", logo: "logo/google-gemini.png", y: 810 },
];

// winnerIdx → index into TOOLS above
const MILESTONES: Milestone[] = [
  { label: "Coding",          sub: "debugging & scripting",  winnerIdx: 0, y: 220 },
  { label: "Writing",         sub: "prose & content",        winnerIdx: 1, y: 380 },
  { label: "Context Window",  sub: "long documents",         winnerIdx: 2, y: 540 },
  { label: "Ecosystem",       sub: "plugins & integrations", winnerIdx: 0, y: 700 },
  { label: "Reliability",     sub: "honesty & accuracy",     winnerIdx: 1, y: 860 },
];

// ─── Layout constants ─────────────────────────────────────────────────────────
//
//   USER ─── [bezier] ──► MILESTONE ─── [bezier] ──► AI TOOL
//   x=200                  x=880                      x=1700
//

const USER_X  = 200;
const USER_Y  = 540;
const MID_X   = 880;
const TOOL_X  = 1700;
const CP1_X   = Math.round((USER_X + MID_X) / 2);   // 540  — control point, segment 1
const CP2_X   = Math.round((MID_X  + TOOL_X) / 2);  // 1290 — control point, segment 2

// ─── Timeline ─────────────────────────────────────────────────────────────────

const FIRST_MILESTONE_AT = 68;
const MILESTONE_STAGGER  = 30;
const milestoneStart     = (i: number) => FIRST_MILESTONE_AT + i * MILESTONE_STAGGER;

// last path finishes: milestoneStart(4) + 58 = 68 + 120 + 58 = 246
// CTA fades in at 256, fully visible at 291 — hold until 340
export const AI_ROUTING_MAP_TOTAL_FRAMES = 340;

// ─── SVG path helpers ─────────────────────────────────────────────────────────

const seg1 = (my: number) =>
  `M ${USER_X},${USER_Y} C ${CP1_X},${USER_Y} ${CP1_X},${my} ${MID_X},${my}`;

const seg2 = (my: number, ty: number) =>
  `M ${MID_X},${my} C ${CP2_X},${my} ${CP2_X},${ty} ${TOOL_X},${ty}`;

// ─── AnimatedPath ─────────────────────────────────────────────────────────────
//
//  Uses SVG pathLength="1" trick so stroke-dasharray is normalised to [0,1].
//  stroke-dashoffset goes from 1 (hidden) → 0 (fully drawn), revealing
//  the path from its START point to its END point.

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

// ─── MilestoneNode ────────────────────────────────────────────────────────────

const MilestoneNode: React.FC<{ m: Milestone; startFrame: number }> = ({ m, startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tool = TOOLS[m.winnerIdx];

  const p = spring({
    frame, fps,
    delay: startFrame,
    config: { damping: 14, stiffness: 150 },
  });

  return (
    <div style={{
      position: "absolute",
      left:  MID_X - 190,
      top:   m.y   - 56,
      width: 380,
      opacity: p,
      transform: `scale(${0.88 + p * 0.12})`,
    }}>
      <div style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        borderLeft: `6px solid ${tool.brand}`,
        padding: "18px 28px",
        boxShadow: `0 4px 24px rgba(0,0,0,0.09), 0 0 0 1px rgba(0,0,0,0.05)`,
      }}>
        <div style={{ fontSize: 32, fontWeight: 700, color: "#1A1A1A", marginBottom: 6 }}>
          {m.label}
        </div>
        <div style={{ fontSize: 18, color: "#AAAAAA" }}>{m.sub}</div>
      </div>
    </div>
  );
};

// ─── Main composition ─────────────────────────────────────────────────────────

export const AIRoutingMap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Header fade-in
  const headerP = interpolate(frame, [0, 28], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // User node spring
  const userP = spring({ frame, fps, delay: 18, config: { damping: 14, stiffness: 130 } });

  // Tool node springs (staggered)
  const toolP = TOOLS.map((_, i) =>
    spring({ frame, fps, delay: 26 + i * 14, config: { damping: 14, stiffness: 130 } })
  );

  // CTA text
  const lastPathEnd = milestoneStart(MILESTONES.length - 1) + 58;
  const ctaP = interpolate(frame, [lastPathEnd + 10, lastPathEnd + 38], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#F5F7FA", fontFamily: "Inter, sans-serif" }}>

      {/* ── Sound effects ── */}
      {MILESTONES.map((_, i) => (
        <Sequence key={i} from={milestoneStart(i)} durationInFrames={20}>
          <Audio src={staticFile("sfx/card-pop.wav")} volume={0.38} />
        </Sequence>
      ))}

      {/* ── Header ── */}
      <div style={{
        position: "absolute",
        top: 48, left: 80, right: 80,
        opacity: headerP,
        transform: `translateY(${(1 - headerP) * -14}px)`,
      }}>
        <div style={{
          fontSize: 13, fontWeight: 700, color: "#D97757",
          letterSpacing: 3, textTransform: "uppercase", marginBottom: 8,
        }}>
          Not a Hierarchy — A Routing Map
        </div>
        <div style={{ fontSize: 44, fontWeight: 800, color: "#1A1A1A", letterSpacing: "-0.5px" }}>
          Which AI is best{" "}
          <span style={{ color: "#D97757" }}>for this task?</span>
        </div>
      </div>

      {/* ── SVG routes (glow + main line) ── */}
      <svg
        style={{ position: "absolute", inset: 0 }}
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
      >
        <defs>
          <filter id="routeGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Glow pass */}
        <g filter="url(#routeGlow)">
          {MILESTONES.map((m, i) => {
            const tool = TOOLS[m.winnerIdx];
            const at   = milestoneStart(i);
            return (
              <React.Fragment key={i}>
                <AnimatedPath d={seg1(m.y)} color={tool.brand} strokeWidth={10}
                  startFrame={at + 4} endFrame={at + 30} opacity={0.18} />
                <AnimatedPath d={seg2(m.y, tool.y)} color={tool.brand} strokeWidth={10}
                  startFrame={at + 28} endFrame={at + 58} opacity={0.18} />
              </React.Fragment>
            );
          })}
        </g>

        {/* Main lines */}
        {MILESTONES.map((m, i) => {
          const tool = TOOLS[m.winnerIdx];
          const at   = milestoneStart(i);
          return (
            <React.Fragment key={i}>
              <AnimatedPath d={seg1(m.y)} color={tool.brand} strokeWidth={3.5}
                startFrame={at + 4} endFrame={at + 30} />
              <AnimatedPath d={seg2(m.y, tool.y)} color={tool.brand} strokeWidth={3.5}
                startFrame={at + 28} endFrame={at + 58} />
            </React.Fragment>
          );
        })}

        {/* Junction dots at milestone entry/exit points */}
        {MILESTONES.map((m, i) => {
          const tool = TOOLS[m.winnerIdx];
          const at   = milestoneStart(i);
          const p1   = interpolate(frame, [at + 28, at + 32], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          });
          const p2   = interpolate(frame, [at + 56, at + 62], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          });
          return (
            <React.Fragment key={i}>
              {/* Dot at start of seg2 (milestone exit) */}
              <circle cx={MID_X} cy={m.y} r={6} fill={tool.brand} opacity={p1 * 0.9} />
              {/* Dot at tool node entry */}
              <circle cx={TOOL_X} cy={tool.y} r={6} fill={tool.brand} opacity={p2 * 0.9} />
            </React.Fragment>
          );
        })}
      </svg>

      {/* ── User node ── */}
      <div style={{
        position: "absolute",
        left:   USER_X - 58,
        top:    USER_Y - 58,
        width:  116,
        height: 116,
        borderRadius: "50%",
        backgroundColor: "#1A1A1A",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 8px 36px rgba(0,0,0,0.24)",
        opacity: userP,
        transform: `scale(${userP})`,
      }}>
        {/* Person SVG icon */}
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="7" r="4" fill="white" />
          <path d="M4 21c0-4.418 3.582-8 8-8s8 3.582 8 8"
            stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#FFFFFF", marginTop: 4, letterSpacing: 1 }}>
          YOU
        </div>
      </div>

      {/* ── Milestone nodes ── */}
      {MILESTONES.map((m, i) => (
        <MilestoneNode key={i} m={m} startFrame={milestoneStart(i)} />
      ))}

      {/* ── AI tool nodes (right side) ── */}
      {TOOLS.map((tool, i) => (
        <div key={i} style={{
          position: "absolute",
          left:   TOOL_X - 72,
          top:    tool.y - 72,
          width:  144,
          height: 144,
          borderRadius: "50%",
          backgroundColor: "#FFFFFF",
          border: `5px solid ${tool.brand}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 7,
          boxShadow: `0 8px 36px ${tool.brand}33, 0 0 0 1px rgba(0,0,0,0.04)`,
          opacity: toolP[i],
          transform: `scale(${toolP[i]})`,
        }}>
          <Img
            src={staticFile(tool.logo)}
            style={{ width: 54, height: 54, objectFit: "contain" }}
          />
          <div style={{ fontSize: 14, fontWeight: 700, color: "#1A1A1A" }}>{tool.name}</div>
        </div>
      ))}

      {/* ── CTA quote ── */}
      <div style={{
        position: "absolute",
        bottom: 52, left: 0, right: 0,
        textAlign: "center",
        opacity: ctaP,
        transform: `translateY(${(1 - ctaP) * 16}px)`,
      }}>
        <span style={{ fontSize: 21, color: "#999999" }}>
          People who&apos;ve figured this out are doing{" "}
          <span style={{ color: "#1A1A1A", fontWeight: 700 }}>dramatically better work</span>{" "}
          than those who picked one tool and stuck with it.
        </span>
      </div>

    </AbsoluteFill>
  );
};
