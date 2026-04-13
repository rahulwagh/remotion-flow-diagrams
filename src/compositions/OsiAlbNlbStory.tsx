import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CANVAS_H,
  CANVAS_W,
  OSI_LAYERS,
  ROUTES,
  S1_FIRST_LAYER,
  S1_HIGHLIGHT_L4,
  S1_HIGHLIGHT_L7,
  S1_HOLD_END,
  S1_LAYER_STAGGER,
  S2_HOLD_END,
  S2_NODES_IN,
  S2_REQ_END,
  S2_REQ_START,
  S2_START,
  S2_TITLE_IN,
  S3_EXPLAIN,
  S3_FAIL_FLASH,
  S3_HOLD_END,
  S3_NODES_IN,
  S3_REQ_START,
  S3_START,
  S3_TITLE_IN,
  S4_HOLD_END,
  S4_NODES_IN,
  S4_REQ_END,
  S4_REQ_START,
  S4_START,
  S4_STRIP_ANIM,
  S4_TITLE_IN,
  TOTAL_FRAMES,
} from "../data/osiAlbNlbStory";

const fontFamily = "Inter, system-ui, -apple-system, sans-serif";

// Light theme
const BG = "#F0F4F8";
const TEXT = "#1E293B";
const SUBTEXT = "#475569";
const WHITE = "#FFFFFF";
const ACCENT = "#FF42A1";
const NLB_BLUE = "#0EA5E9";
const ALB_PURPLE = "#8B5CF6";
const FAIL_RED = "#EF4444";
const SUCCESS_GREEN = "#10B981";

export const OSI_ALB_NLB_STORY_TOTAL_FRAMES = TOTAL_FRAMES;

// ═══════════════════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════════════════

// Dashed-border box
const Box: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  label: string;
  sublabel?: string;
  emoji?: string;
  appear: number;
  borderColor?: string;
  bg?: string;
}> = ({ x, y, w = 220, h = 130, label, sublabel, emoji, appear, borderColor = "#004D80", bg = WHITE }) => (
  <g
    transform={`translate(${x} ${y}) scale(${appear})`}
    style={{ opacity: appear, transformOrigin: `${x}px ${y}px` }}
  >
    <rect
      x={-w / 2}
      y={-h / 2}
      width={w}
      height={h}
      rx={14}
      fill={bg}
      stroke={borderColor}
      strokeWidth={3}
      strokeDasharray="8 6"
    />
    {emoji && (
      <text textAnchor="middle" y={sublabel ? -h / 2 + 52 : -h / 2 + 58} fontSize={40} fontFamily={fontFamily}>
        {emoji}
      </text>
    )}
    <text
      textAnchor="middle"
      y={sublabel ? h / 2 - 30 : h / 2 - 20}
      fontSize={20}
      fontWeight={700}
      fontFamily={fontFamily}
      fill={TEXT}
    >
      {label}
    </text>
    {sublabel && (
      <text
        textAnchor="middle"
        y={h / 2 - 10}
        fontSize={14}
        fontWeight={500}
        fontFamily={fontFamily}
        fill={SUBTEXT}
      >
        {sublabel}
      </text>
    )}
  </g>
);

// Animated edge (quadratic bezier)
const Edge: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  progress: number;
  color: string;
  width?: number;
}> = ({ x1, y1, x2, y2, progress, color, width = 3.5 }) => {
  const cx = (x1 + x2) / 2;
  const d = `M ${x1} ${y1} Q ${cx} ${y1}, ${cx} ${(y1 + y2) / 2} T ${x2} ${y2}`;
  const len = Math.hypot(x2 - x1, y2 - y1) * 1.3;
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeDasharray={len}
      strokeDashoffset={len * (1 - progress)}
      opacity={0.85}
    />
  );
};

// Floating packet (emoji + optional label) that flies along a two-segment path
const Packet: React.FC<{
  sx: number; sy: number;
  mx: number; my: number;
  ex: number; ey: number;
  start: number; dur: number;
  emoji?: string;
  label?: string;
  color?: string;
}> = ({ sx, sy, mx, my, ex, ey, start, dur, emoji = "📦", label, color = NLB_BLUE }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  let px: number, py: number;
  if (t < 0.5) {
    const u = t / 0.5;
    px = sx + (mx - sx) * u;
    py = sy + (my - sy) * u;
  } else {
    const u = (t - 0.5) / 0.5;
    px = mx + (ex - mx) * u;
    py = my + (ey - my) * u;
  }
  const op = interpolate(t, [0, 0.04, 0.94, 1], [0, 1, 1, 0]);
  return (
    <g style={{ opacity: op }}>
      {label && (
        <>
          <rect x={px - 52} y={py - 54} width={104} height={28} rx={14} fill={color} />
          <text x={px} y={py - 35} textAnchor="middle" fontSize={15} fontWeight={700} fill={WHITE} fontFamily={fontFamily}>
            {label}
          </text>
          <polygon points={`${px - 5},${py - 26} ${px + 5},${py - 26} ${px},${py - 18}`} fill={color} />
        </>
      )}
      <text x={px} y={py + 10} textAnchor="middle" fontSize={28} fontFamily={fontFamily}>
        {emoji}
      </text>
    </g>
  );
};

// Pulsing glow ring
const PulseRing: React.FC<{ cx: number; cy: number; r: number; color: string; intensity: number }> = ({
  cx,
  cy,
  r,
  color,
  intensity,
}) => {
  const frame = useCurrentFrame();
  const pulse = Math.sin(frame * 0.15) * 0.3 + 0.7;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={r + pulse * 8}
      fill="none"
      stroke={color}
      strokeWidth={3}
      opacity={intensity * pulse * 0.6}
    />
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Scene 1 — OSI 7-Layer Stack
// ═══════════════════════════════════════════════════════════════════════

const Scene1_OsiStack: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneOp = interpolate(frame, [S1_HOLD_END - 30, S1_HOLD_END], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Title
  const titleA = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  // Stack layout — centered, layers stacked bottom (layer 1) to top (layer 7)
  const stackX = CANVAS_W / 2;
  const layerH = 82;
  const layerW = 820;
  const stackTop = 180;

  // Highlight intensities for L7 and L4
  const l7Glow = interpolate(frame, [S1_HIGHLIGHT_L7, S1_HIGHLIGHT_L7 + 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const l4Glow = interpolate(frame, [S1_HIGHLIGHT_L4, S1_HIGHLIGHT_L4 + 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Layer 7 and 4 callout labels
  const l7LabelOp = interpolate(frame, [S1_HIGHLIGHT_L7 + 10, S1_HIGHLIGHT_L7 + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const l4LabelOp = interpolate(frame, [S1_HIGHLIGHT_L4 + 10, S1_HIGHLIGHT_L4 + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <g opacity={sceneOp}>
      {/* Title */}
      <g transform={`translate(${stackX} 80) scale(${titleA})`} style={{ opacity: titleA }}>
        <text textAnchor="middle" fontSize={56} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>
          The OSI 7-Layer Model
        </text>
        <text textAnchor="middle" y={44} fontSize={24} fontWeight={500} fill={SUBTEXT} fontFamily={fontFamily}>
          Every network request travels through these 7 layers
        </text>
      </g>

      {/* Layers — rendered bottom up (layer 1 at bottom) */}
      {OSI_LAYERS.slice()
        .reverse()
        .map((layer, renderIdx) => {
          // renderIdx 0 = layer 1 (bottom), renderIdx 6 = layer 7 (top)
          const layerIdx = renderIdx; // 0..6, 0=Physical, 6=Application
          const y = stackTop + (6 - layerIdx) * layerH;
          const delay = S1_FIRST_LAYER + layerIdx * S1_LAYER_STAGGER;
          const appear = spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 100 } });

          const isL7 = layer.num === 7;
          const isL4 = layer.num === 4;
          const glow = isL7 ? l7Glow : isL4 ? l4Glow : 0;
          const glowColor = isL7 ? ALB_PURPLE : NLB_BLUE;

          return (
            <g key={layer.num} transform={`translate(${stackX} ${y}) scale(${appear})`} style={{ opacity: appear, transformOrigin: `${stackX}px ${y}px` }}>
              {/* Glow behind */}
              {glow > 0 && (
                <rect
                  x={-layerW / 2 - 6}
                  y={-layerH / 2 - 4}
                  width={layerW + 12}
                  height={layerH + 8}
                  rx={14}
                  fill="none"
                  stroke={glowColor}
                  strokeWidth={4}
                  opacity={glow * 0.7 + Math.sin(frame * 0.18) * 0.15}
                />
              )}

              {/* Layer bar */}
              <rect
                x={-layerW / 2}
                y={-layerH / 2}
                width={layerW}
                height={layerH - 6}
                rx={12}
                fill={WHITE}
                stroke={layer.color}
                strokeWidth={2.5}
              />

              {/* Number badge */}
              <rect x={-layerW / 2 + 12} y={-layerH / 2 + 10} width={56} height={56} rx={28} fill={layer.color} />
              <text
                x={-layerW / 2 + 40}
                y={-layerH / 2 + 46}
                textAnchor="middle"
                fontSize={28}
                fontWeight={800}
                fill={WHITE}
                fontFamily={fontFamily}
              >
                {layer.num}
              </text>

              {/* Name */}
              <text
                x={-layerW / 2 + 88}
                y={-layerH / 2 + 34}
                fontSize={24}
                fontWeight={700}
                fill={TEXT}
                fontFamily={fontFamily}
              >
                {layer.name}
              </text>

              {/* Protocol tag */}
              <text
                x={-layerW / 2 + 88}
                y={-layerH / 2 + 58}
                fontSize={15}
                fontWeight={600}
                fill={layer.color}
                fontFamily={fontFamily}
              >
                {layer.protocol}
              </text>

              {/* Description */}
              <text
                x={layerW / 2 - 16}
                y={-layerH / 2 + 46}
                textAnchor="end"
                fontSize={17}
                fontWeight={500}
                fill={SUBTEXT}
                fontFamily={fontFamily}
              >
                {layer.desc}
              </text>
            </g>
          );
        })}

      {/* Callout: ALB → Layer 7 */}
      <g style={{ opacity: l7LabelOp }}>
        <line x1={stackX + layerW / 2 + 10} y1={stackTop + 0 * layerH} x2={stackX + layerW / 2 + 80} y2={stackTop + 0 * layerH - 20} stroke={ALB_PURPLE} strokeWidth={2.5} strokeDasharray="6 4" />
        <rect x={stackX + layerW / 2 + 80} y={stackTop + 0 * layerH - 52} width={260} height={60} rx={14} fill={ALB_PURPLE} />
        <text x={stackX + layerW / 2 + 210} y={stackTop + 0 * layerH - 30} textAnchor="middle" fontSize={18} fontWeight={700} fill={WHITE} fontFamily={fontFamily}>
          🛍️ ALB works here
        </text>
        <text x={stackX + layerW / 2 + 210} y={stackTop + 0 * layerH - 8} textAnchor="middle" fontSize={14} fontWeight={500} fill="rgba(255,255,255,0.8)" fontFamily={fontFamily}>
          Reads URLs, headers, cookies
        </text>
      </g>

      {/* Callout: NLB → Layer 4 */}
      <g style={{ opacity: l4LabelOp }}>
        <line x1={stackX + layerW / 2 + 10} y1={stackTop + 3 * layerH} x2={stackX + layerW / 2 + 80} y2={stackTop + 3 * layerH + 20} stroke={NLB_BLUE} strokeWidth={2.5} strokeDasharray="6 4" />
        <rect x={stackX + layerW / 2 + 80} y={stackTop + 3 * layerH - 2} width={260} height={60} rx={14} fill={NLB_BLUE} />
        <text x={stackX + layerW / 2 + 210} y={stackTop + 3 * layerH + 20} textAnchor="middle" fontSize={18} fontWeight={700} fill={WHITE} fontFamily={fontFamily}>
          🚧 NLB works here
        </text>
        <text x={stackX + layerW / 2 + 210} y={stackTop + 3 * layerH + 42} textAnchor="middle" fontSize={14} fontWeight={500} fill="rgba(255,255,255,0.8)" fontFamily={fontFamily}>
          Only sees IP + Port
        </text>
      </g>

      {/* Vertical arrow on left — "Data flows ↕" */}
      <g style={{ opacity: spring({ frame: frame - S1_FIRST_LAYER - 7 * S1_LAYER_STAGGER - 10, fps, config: { damping: 14, stiffness: 100 } }) }}>
        <line x1={stackX - layerW / 2 - 40} y1={stackTop - layerH / 2 + 10} x2={stackX - layerW / 2 - 40} y2={stackTop + 6 * layerH + layerH / 2 - 10} stroke={SUBTEXT} strokeWidth={2} markerEnd="url(#arrowDown)" markerStart="url(#arrowUp)" />
        <text x={stackX - layerW / 2 - 60} y={stackTop + 3 * layerH} textAnchor="middle" fontSize={16} fontWeight={600} fill={SUBTEXT} fontFamily={fontFamily} transform={`rotate(-90 ${stackX - layerW / 2 - 60} ${stackTop + 3 * layerH})`}>
          Data flows ↕
        </text>
      </g>
    </g>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Scene 2 — ALB at Layer 7 (route-based routing)
// ═══════════════════════════════════════════════════════════════════════

const Scene2_ALB: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneOp = interpolate(frame, [S2_START - 10, S2_START + 20, S2_HOLD_END - 30, S2_HOLD_END], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const titleA = spring({ frame: frame - S2_TITLE_IN, fps, config: { damping: 14, stiffness: 120 } });
  const nodeA = (d: number) => spring({ frame: frame - S2_NODES_IN - d, fps, config: { damping: 12, stiffness: 110 } });

  // Layout
  const usersX = 260;
  const albX = 820;
  const serversX = 1440;
  const yTop = 380;
  const yMid = 540;
  const yBot = 700;
  const ys = [yTop, yMid, yBot];

  // Edge progress
  const edgeT = interpolate(frame, [S2_REQ_START - 15, S2_REQ_START + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Mini OSI strip on left (just L7 highlighted)
  const stripA = spring({ frame: frame - S2_START - 10, fps, config: { damping: 14, stiffness: 100 } });
  const stripX = 60;
  const stripY = 380;

  // Packet stagger
  const pkts = ROUTES.flatMap((r, i) => [
    { ...r, ci: i, start: S2_REQ_START + i * 32, dur: 80 },
    { ...r, ci: i, start: S2_REQ_START + 100 + i * 32, dur: 80 },
  ]);

  return (
    <g opacity={sceneOp}>
      {/* Title */}
      <g transform={`translate(${CANVAS_W / 2} 110) scale(${titleA})`} style={{ opacity: titleA }}>
        <text textAnchor="middle" fontSize={54} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>
          Application Load Balancer — Layer 7
        </text>
        <text y={46} textAnchor="middle" fontSize={24} fontWeight={500} fill={SUBTEXT} fontFamily={fontFamily}>
          ALB reads the URL path and routes each request to the right backend
        </text>
      </g>

      {/* Mini OSI strip — 7 tiny bars, L7 glowing */}
      <g style={{ opacity: stripA }} transform={`translate(${stripX} ${stripY})`}>
        {OSI_LAYERS.slice().reverse().map((l, ri) => {
          const ly = ri * 44;
          const isL7 = l.num === 7;
          return (
            <g key={l.num}>
              <rect x={0} y={ly} width={90} height={38} rx={8} fill={isL7 ? ALB_PURPLE : WHITE} stroke={l.color} strokeWidth={isL7 ? 3 : 1.5} />
              <text x={45} y={ly + 24} textAnchor="middle" fontSize={14} fontWeight={700} fill={isL7 ? WHITE : TEXT} fontFamily={fontFamily}>
                L{l.num}
              </text>
              {isL7 && (
                <text x={100} y={ly + 24} fontSize={13} fontWeight={600} fill={ALB_PURPLE} fontFamily={fontFamily}>
                  ← ALB
                </text>
              )}
            </g>
          );
        })}
      </g>

      {/* Edges — colored per route */}
      {ROUTES.map((r, i) => (
        <React.Fragment key={i}>
          <Edge x1={usersX + 90} y1={ys[i]} x2={albX - 140} y2={yMid} progress={edgeT} color={r.color} />
          <Edge x1={albX + 140} y1={yMid} x2={serversX - 120} y2={ys[i]} progress={edgeT} color={r.color} />
        </React.Fragment>
      ))}

      {/* Users */}
      {ROUTES.map((r, i) => (
        <Box
          key={`u${i}`}
          x={usersX}
          y={ys[i]}
          w={180}
          h={100}
          label={`User ${i + 1}`}
          sublabel={r.path}
          emoji="🧑"
          appear={nodeA(i * 5)}
          borderColor={r.color}
        />
      ))}

      {/* ALB */}
      <Box
        x={albX}
        y={yMid}
        w={280}
        h={180}
        label="ALB · Layer 7"
        sublabel="Reads URL path"
        emoji="🛍️"
        appear={nodeA(20)}
        borderColor={ALB_PURPLE}
      />
      {nodeA(20) > 0.5 && <PulseRing cx={albX} cy={yMid} r={100} color={ALB_PURPLE} intensity={nodeA(20)} />}

      {/* Servers */}
      {ROUTES.map((r, i) => (
        <Box
          key={`s${i}`}
          x={serversX}
          y={ys[i]}
          w={220}
          h={100}
          label={r.label}
          emoji={r.emoji}
          appear={nodeA(30 + i * 5)}
          borderColor={r.color}
        />
      ))}

      {/* Packets */}
      {pkts.map((p, i) => (
        <Packet
          key={i}
          sx={usersX + 90}
          sy={ys[p.ci]}
          mx={albX}
          my={yMid}
          ex={serversX - 100}
          ey={ys[p.ci]}
          start={p.start}
          dur={p.dur}
          emoji="🧑"
          label={p.path}
          color={p.color}
        />
      ))}

      {/* Success badges next to each server */}
      {ROUTES.map((r, i) => {
        const badgeOp = interpolate(frame, [S2_REQ_START + i * 32 + 70, S2_REQ_START + i * 32 + 85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <g key={`ok${i}`} style={{ opacity: badgeOp }}>
            <rect x={serversX + 120} y={ys[i] - 18} width={70} height={36} rx={18} fill={SUCCESS_GREEN} />
            <text x={serversX + 155} y={ys[i] + 7} textAnchor="middle" fontSize={16} fontWeight={700} fill={WHITE} fontFamily={fontFamily}>
              ✓ OK
            </text>
          </g>
        );
      })}

      {/* Caption */}
      <g
        transform={`translate(${CANVAS_W / 2} 960)`}
        style={{
          opacity: interpolate(frame, [S2_REQ_END - 30, S2_REQ_END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        <rect x={-520} y={-36} width={1040} height={64} rx={12} fill={WHITE} stroke={ALB_PURPLE} strokeWidth={2} />
        <text textAnchor="middle" y={5} fontSize={22} fontWeight={700} fill={TEXT} fontFamily={fontFamily}>
          ✅  ALB reads /shoes, /food, /electronics and sends each to the right server
        </text>
      </g>
    </g>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Scene 3 — Same requests hit NLB → FAILS
// ═══════════════════════════════════════════════════════════════════════

const Scene3_NLB_Fail: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneOp = interpolate(frame, [S3_START - 10, S3_START + 20, S3_HOLD_END - 30, S3_HOLD_END], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const titleA = spring({ frame: frame - S3_TITLE_IN, fps, config: { damping: 14, stiffness: 120 } });
  const nodeA = (d: number) => spring({ frame: frame - S3_NODES_IN - d, fps, config: { damping: 12, stiffness: 110 } });

  const usersX = 260;
  const nlbX = 820;
  const yTop = 380;
  const yMid = 540;
  const yBot = 700;
  const ys = [yTop, yMid, yBot];

  const edgeT = interpolate(frame, [S3_REQ_START - 15, S3_REQ_START + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Fail flash
  const failOp = interpolate(frame, [S3_FAIL_FLASH, S3_FAIL_FLASH + 8, S3_FAIL_FLASH + 40, S3_FAIL_FLASH + 50], [0, 1, 1, 0.85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Shake
  const shakeX =
    frame >= S3_FAIL_FLASH && frame < S3_FAIL_FLASH + 30
      ? Math.sin((frame - S3_FAIL_FLASH) * 2.5) * 8 * (1 - (frame - S3_FAIL_FLASH) / 30)
      : 0;

  // Explain callout
  const explainOp = interpolate(frame, [S3_EXPLAIN, S3_EXPLAIN + 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Mini OSI strip
  const stripA = spring({ frame: frame - S3_START - 10, fps, config: { damping: 14, stiffness: 100 } });

  return (
    <g opacity={sceneOp}>
      {/* Title */}
      <g transform={`translate(${CANVAS_W / 2} 110) scale(${titleA})`} style={{ opacity: titleA }}>
        <text textAnchor="middle" fontSize={54} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>
          Same Requests → Network Load Balancer?
        </text>
        <text y={46} textAnchor="middle" fontSize={24} fontWeight={500} fill={FAIL_RED} fontFamily={fontFamily}>
          NLB operates at Layer 4 — it CANNOT read URL paths
        </text>
      </g>

      {/* Mini OSI strip — L4 highlighted */}
      <g style={{ opacity: stripA }} transform="translate(60 380)">
        {OSI_LAYERS.slice().reverse().map((l, ri) => {
          const ly = ri * 44;
          const isL4 = l.num === 4;
          return (
            <g key={l.num}>
              <rect x={0} y={ly} width={90} height={38} rx={8} fill={isL4 ? NLB_BLUE : WHITE} stroke={l.color} strokeWidth={isL4 ? 3 : 1.5} />
              <text x={45} y={ly + 24} textAnchor="middle" fontSize={14} fontWeight={700} fill={isL4 ? WHITE : TEXT} fontFamily={fontFamily}>
                L{l.num}
              </text>
              {isL4 && (
                <text x={100} y={ly + 24} fontSize={13} fontWeight={600} fill={NLB_BLUE} fontFamily={fontFamily}>
                  ← NLB
                </text>
              )}
              {/* Strikethrough layers 5-7 */}
              {l.num >= 5 && (
                <line x1={4} y1={ly + 19} x2={86} y2={ly + 19} stroke={FAIL_RED} strokeWidth={2.5} opacity={explainOp * 0.8} />
              )}
            </g>
          );
        })}
      </g>

      {/* Edges — all same gray because NLB can't differentiate */}
      {ROUTES.map((_, i) => (
        <React.Fragment key={i}>
          <Edge x1={usersX + 90} y1={ys[i]} x2={nlbX - 140} y2={yMid} progress={edgeT} color="#94A3B8" />
        </React.Fragment>
      ))}

      {/* Users with colored route labels */}
      {ROUTES.map((r, i) => (
        <Box
          key={`u${i}`}
          x={usersX}
          y={ys[i]}
          w={180}
          h={100}
          label={`User ${i + 1}`}
          sublabel={r.path}
          emoji="🧑"
          appear={nodeA(i * 5)}
          borderColor={r.color}
        />
      ))}

      {/* NLB — shakes on fail */}
      <g transform={`translate(${shakeX} 0)`}>
        <Box
          x={nlbX}
          y={yMid}
          w={280}
          h={180}
          label="NLB · Layer 4"
          sublabel="Only sees IP:Port"
          emoji="🚧"
          appear={nodeA(20)}
          borderColor={NLB_BLUE}
        />
      </g>

      {/* Packets flying in */}
      {ROUTES.map((r, i) => (
        <Packet
          key={i}
          sx={usersX + 90}
          sy={ys[i]}
          mx={nlbX - 50}
          my={yMid}
          ex={nlbX}
          ey={yMid}
          start={S3_REQ_START + i * 20}
          dur={60}
          emoji="🧑"
          label={r.path}
          color={r.color}
        />
      ))}

      {/* Big red X over NLB on fail */}
      <g style={{ opacity: failOp }} transform={`translate(${nlbX + shakeX} ${yMid})`}>
        <circle r={90} fill="rgba(239,68,68,0.12)" />
        <text textAnchor="middle" y={22} fontSize={100} fontFamily={fontFamily} fill={FAIL_RED} style={{ filter: "drop-shadow(0 0 12px rgba(239,68,68,0.5))" }}>
          ✕
        </text>
      </g>

      {/* Explanation callout */}
      <g style={{ opacity: explainOp }} transform={`translate(${nlbX + 200} ${yMid - 150})`}>
        <rect x={0} y={0} width={560} height={170} rx={16} fill={WHITE} stroke={FAIL_RED} strokeWidth={2.5} />
        <text x={28} y={36} fontSize={20} fontWeight={800} fill={FAIL_RED} fontFamily={fontFamily}>
          ❌ Why it fails
        </text>
        <text x={28} y={68} fontSize={17} fontWeight={500} fill={TEXT} fontFamily={fontFamily}>
          NLB works at Layer 4 (Transport) — it only sees:
        </text>
        <text x={28} y={96} fontSize={19} fontWeight={700} fill={NLB_BLUE} fontFamily={fontFamily}>
          Source IP : Port  →  Destination IP : Port
        </text>
        <text x={28} y={128} fontSize={17} fontWeight={500} fill={TEXT} fontFamily={fontFamily}>
          It has NO visibility into /shoes, /food, /electronics.
        </text>
        <text x={28} y={156} fontSize={16} fontWeight={600} fill={SUBTEXT} fontFamily={fontFamily}>
          These route paths live in Layer 7 — above NLB's pay grade!
        </text>
      </g>

      {/* Bottom caption */}
      <g
        transform={`translate(${CANVAS_W / 2} 960)`}
        style={{
          opacity: interpolate(frame, [S3_EXPLAIN + 30, S3_EXPLAIN + 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        <rect x={-530} y={-36} width={1060} height={64} rx={12} fill={WHITE} stroke={FAIL_RED} strokeWidth={2} />
        <text textAnchor="middle" y={5} fontSize={22} fontWeight={700} fill={TEXT} fontFamily={fontFamily}>
          ❌  NLB can't read URLs — sending /shoes, /food, /electronics to it simply won't work
        </text>
      </g>
    </g>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Scene 4 — NLB Fix: strip routes, use only IP:Port
// ═══════════════════════════════════════════════════════════════════════

const Scene4_NLB_Fix: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneOp = interpolate(frame, [S4_START - 10, S4_START + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const titleA = spring({ frame: frame - S4_TITLE_IN, fps, config: { damping: 14, stiffness: 120 } });
  const nodeA = (d: number) => spring({ frame: frame - S4_NODES_IN - d, fps, config: { damping: 12, stiffness: 110 } });

  // Strip animation — route labels cross out
  const stripT = interpolate(frame, [S4_STRIP_ANIM, S4_STRIP_ANIM + 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const usersX = 260;
  const nlbX = 820;
  const serversX = 1460;
  const yTop = 380;
  const yMid = 540;
  const yBot = 700;
  const ys = [yTop, yMid, yBot];

  const edgeT = interpolate(frame, [S4_REQ_START - 15, S4_REQ_START + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 6 packets — all same blue, distributed round-robin
  const pkts = [0, 1, 2, 0, 1, 2].map((vi, i) => ({
    vi,
    start: S4_REQ_START + i * 26,
    dur: 80,
  }));

  return (
    <g opacity={sceneOp}>
      {/* Title */}
      <g transform={`translate(${CANVAS_W / 2} 110) scale(${titleA})`} style={{ opacity: titleA }}>
        <text textAnchor="middle" fontSize={54} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>
          The Fix: Strip Routes → Use IP : Port
        </text>
        <text y={46} textAnchor="middle" fontSize={24} fontWeight={500} fill={SUCCESS_GREEN} fontFamily={fontFamily}>
          NLB distributes plain TCP connections — fast & efficient
        </text>
      </g>

      {/* "Before → After" strip transition */}
      <g transform={`translate(${usersX - 80} 260)`}>
        {ROUTES.map((r, i) => {
          const y = i * 46;
          return (
            <g key={i}>
              {/* Before: route label with strikethrough */}
              <text x={0} y={y + 18} fontSize={20} fontWeight={600} fill={SUBTEXT} fontFamily={fontFamily} style={{ opacity: 1 - stripT * 0.5 }}>
                {r.path}
              </text>
              <line x1={-4} y1={y + 12} x2={4 + r.path.length * 11} y2={y + 12} stroke={FAIL_RED} strokeWidth={3} opacity={stripT} />
              {/* After: plain IP:Port targeting NLB */}
              <text x={160} y={y + 18} fontSize={20} fontWeight={700} fill={NLB_BLUE} fontFamily={fontFamily} style={{ opacity: stripT }}>
                → 35.200.10.50:80
              </text>
            </g>
          );
        })}
      </g>

      {/* Edges — single blue color */}
      {ys.map((cy, i) => (
        <React.Fragment key={i}>
          <Edge x1={usersX + 90} y1={cy} x2={nlbX - 140} y2={yMid} progress={edgeT} color={NLB_BLUE} />
          <Edge x1={nlbX + 140} y1={yMid} x2={serversX - 120} y2={ys[i]} progress={edgeT} color={NLB_BLUE} />
        </React.Fragment>
      ))}

      {/* Clients — unique source IPs, all targeting NLB's public IP */}
      {ys.map((cy, i) => (
        <Box
          key={`u${i}`}
          x={usersX}
          y={cy}
          w={210}
          h={100}
          label={`Client · 192.168.1.${10 + i}`}
          sublabel={`→ 35.200.10.50:80`}
          emoji="🖥️"
          appear={nodeA(i * 5)}
          borderColor={NLB_BLUE}
        />
      ))}

      {/* NLB — with its own dedicated public IP */}
      <Box
        x={nlbX}
        y={yMid}
        w={300}
        h={190}
        label="NLB · 35.200.10.50"
        sublabel="Layer 4 · Picks a backend VM"
        emoji="🚧"
        appear={nodeA(20)}
        borderColor={NLB_BLUE}
      />
      {nodeA(20) > 0.5 && <PulseRing cx={nlbX} cy={yMid} r={100} color={NLB_BLUE} intensity={nodeA(20)} />}

      {/* Backend VMs — distinct private IPs */}
      {ys.map((cy, i) => (
        <Box
          key={`v${i}`}
          x={serversX}
          y={cy}
          w={240}
          h={100}
          label={`VM ${i + 1} · 10.128.0.${2 + i}`}
          sublabel={`:80`}
          emoji="🖥️"
          appear={nodeA(30 + i * 5)}
          borderColor={SUCCESS_GREEN}
        />
      ))}

      {/* Two-phase packets: label swaps at NLB midpoint */}
      {pkts.map((p, i) => {
        const t = interpolate(frame, [p.start, p.start + p.dur], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        // Before midpoint: client → NLB (label = NLB IP)
        // After midpoint:  NLB → VM   (label = VM IP)
        const pktLabel = t < 0.5 ? `→ 35.200.10.50:80` : `→ 10.128.0.${2 + p.vi}:80`;
        return (
          <Packet
            key={i}
            sx={usersX + 90}
            sy={ys[i % 3]}
            mx={nlbX}
            my={yMid}
            ex={serversX - 100}
            ey={ys[p.vi]}
            start={p.start}
            dur={p.dur}
            emoji="📦"
            label={pktLabel}
            color={NLB_BLUE}
          />
        );
      })}

      {/* Success badges */}
      {ys.map((cy, i) => {
        const badgeOp = interpolate(frame, [S4_REQ_START + i * 26 + 70, S4_REQ_START + i * 26 + 85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <g key={`ok${i}`} style={{ opacity: badgeOp }}>
            <rect x={serversX + 120} y={cy - 18} width={70} height={36} rx={18} fill={SUCCESS_GREEN} />
            <text x={serversX + 155} y={cy + 7} textAnchor="middle" fontSize={16} fontWeight={700} fill={WHITE} fontFamily={fontFamily}>
              ✓ OK
            </text>
          </g>
        );
      })}

      {/* Bottom caption */}
      <g
        transform={`translate(${CANVAS_W / 2} 960)`}
        style={{
          opacity: interpolate(frame, [S4_REQ_END - 30, S4_REQ_END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        <rect x={-600} y={-40} width={1200} height={72} rx={12} fill={WHITE} stroke={SUCCESS_GREEN} strokeWidth={2} />
        <text textAnchor="middle" y={-4} fontSize={22} fontWeight={700} fill={TEXT} fontFamily={fontFamily}>
          ✅  Client only knows NLB IP (35.200.10.50) · NLB picks a backend VM (10.128.0.x)
        </text>
        <text textAnchor="middle" y={22} fontSize={17} fontWeight={500} fill={SUBTEXT} fontFamily={fontFamily}>
          Client never sees backend IPs — NLB decides the destination using its load-balancing algorithm
        </text>
      </g>
    </g>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Composition Root
// ═══════════════════════════════════════════════════════════════════════

const SceneIndicator: React.FC<{ frame: number }> = ({ frame }) => {
  const scenes = [
    { end: S1_HOLD_END, label: "1/4  OSI Layers", color: SUBTEXT },
    { end: S2_HOLD_END, label: "2/4  ALB · Layer 7", color: ALB_PURPLE },
    { end: S3_HOLD_END, label: "3/4  NLB Fails on Routes", color: FAIL_RED },
    { end: S4_HOLD_END, label: "4/4  NLB Fix · IP:Port", color: NLB_BLUE },
  ];
  const current = scenes.findIndex((s) => frame < s.end) ?? 3;
  const s = scenes[Math.min(current, scenes.length - 1)];
  return (
    <div
      style={{
        position: "absolute",
        bottom: 40,
        right: 60,
        padding: "8px 20px",
        borderRadius: 999,
        background: WHITE,
        border: `2px solid ${s.color}`,
        color: TEXT,
        fontWeight: 700,
        fontSize: 18,
        fontFamily,
      }}
    >
      {s.label}
    </div>
  );
};

// Progress bar at the very bottom
const ProgressBar: React.FC<{ frame: number }> = ({ frame }) => {
  const pct = (frame / TOTAL_FRAMES) * 100;
  return (
    <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 5 }}>
      <div style={{ width: `${pct}%`, height: "100%", background: ACCENT, borderRadius: "0 4px 0 0" }} />
    </div>
  );
};

export const OsiAlbNlbStory: React.FC = () => {
  const frame = useCurrentFrame();

  // Determine which scene to render
  const sceneIdx = frame < S2_START ? 0 : frame < S3_START ? 1 : frame < S4_START ? 2 : 3;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, fontFamily }}>
      <svg width={CANVAS_W} height={CANVAS_H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="osi-grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#CBD5E1" strokeWidth="0.8" opacity="0.35" />
          </pattern>
          <marker id="arrowDown" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
            <path d="M 0 0 L 4 4 L 8 0" fill="none" stroke={SUBTEXT} strokeWidth="1.5" />
          </marker>
          <marker id="arrowUp" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
            <path d="M 0 8 L 4 4 L 8 8" fill="none" stroke={SUBTEXT} strokeWidth="1.5" />
          </marker>
        </defs>
        <rect width={CANVAS_W} height={CANVAS_H} fill="url(#osi-grid)" />

        {sceneIdx === 0 && <Scene1_OsiStack />}
        {sceneIdx === 1 && <Scene2_ALB />}
        {sceneIdx === 2 && <Scene3_NLB_Fail />}
        {sceneIdx === 3 && <Scene4_NLB_Fix />}
      </svg>

      <SceneIndicator frame={frame} />
      <ProgressBar frame={frame} />
    </AbsoluteFill>
  );
};
