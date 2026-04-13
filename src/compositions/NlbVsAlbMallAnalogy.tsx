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
  S1_CARS_END,
  S1_CARS_START,
  S1_HOLD_END,
  S1_NODES_IN,
  S1_TITLE_IN,
  S2_HOLD_END,
  S2_NODES_IN,
  S2_START,
  S2_TITLE_IN,
  S2_USERS_END,
  S2_USERS_START,
  TOTAL_FRAMES,
} from "../data/nlbVsAlbMallAnalogy";

const fontFamily = "Inter, system-ui, -apple-system, sans-serif";

// Light theme tokens
const BG = "#F0F4F8";
const TEXT = "#1E293B";
const SUBTEXT = "#475569";
const NLB_COLOR = "#0EA5E9"; // single-color NLB traffic
const ALB_SHOES = "#EF4444";
const ALB_FOOD = "#F59E0B";
const ALB_ELEC = "#8B5CF6";

export const NLB_VS_ALB_MALL_TOTAL_FRAMES = TOTAL_FRAMES;

// ----- Reusable bits -------------------------------------------------------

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
}> = ({ x, y, w = 240, h = 150, label, sublabel, emoji, appear, borderColor = "#004D80" }) => (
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
      fill="#FFFFFF"
      stroke={borderColor}
      strokeWidth={3}
      strokeDasharray="8 6"
    />
    {emoji && (
      <text textAnchor="middle" y={-h / 2 + 60} fontSize={48} fontFamily={fontFamily}>
        {emoji}
      </text>
    )}
    <text
      textAnchor="middle"
      y={h / 2 - 32}
      fontSize={22}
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
        fontSize={15}
        fontWeight={500}
        fontFamily={fontFamily}
        fill={SUBTEXT}
      >
        {sublabel}
      </text>
    )}
  </g>
);

// Simple curved arrow path between two points
const arrowPath = (x1: number, y1: number, x2: number, y2: number) => {
  const cx = (x1 + x2) / 2;
  return `M ${x1} ${y1} Q ${cx} ${y1}, ${cx} ${(y1 + y2) / 2} T ${x2} ${y2}`;
};

const Edge: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  progress: number;
  color: string;
}> = ({ x1, y1, x2, y2, progress, color }) => {
  // Approximate length so dasharray feels natural
  const len = Math.hypot(x2 - x1, y2 - y1);
  return (
    <path
      d={arrowPath(x1, y1, x2, y2)}
      fill="none"
      stroke={color}
      strokeWidth={4}
      strokeLinecap="round"
      strokeDasharray={len}
      strokeDashoffset={len * (1 - progress)}
      opacity={0.85}
    />
  );
};

// A car emoji that travels along a polyline path (clientX,Y → gateX,Y → vmX,Y)
const Car: React.FC<{
  startX: number;
  startY: number;
  gateX: number;
  gateY: number;
  endX: number;
  endY: number;
  startFrame: number;
  duration: number;
  emoji?: string;
  color?: string;
}> = ({ startX, startY, gateX, gateY, endX, endY, startFrame, duration, emoji = "🚗", color = NLB_COLOR }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Two-segment path: 0..0.5 client→gate, 0.5..1 gate→destination
  let cx: number, cy: number;
  if (t < 0.5) {
    const u = t / 0.5;
    cx = startX + (gateX - startX) * u;
    cy = startY + (gateY - startY) * u;
  } else {
    const u = (t - 0.5) / 0.5;
    cx = gateX + (endX - gateX) * u;
    cy = gateY + (endY - gateY) * u;
  }
  const opacity = interpolate(t, [0, 0.05, 0.95, 1], [0, 1, 1, 0]);
  return (
    <g style={{ opacity }}>
      <circle cx={cx} cy={cy} r={22} fill={color} opacity={0.18} />
      <text x={cx} y={cy + 12} textAnchor="middle" fontSize={32} fontFamily={fontFamily}>
        {emoji}
      </text>
    </g>
  );
};

// User with a speech bubble showing the URL path; bubble + user travel together
const UserWithBubble: React.FC<{
  startX: number;
  startY: number;
  gateX: number;
  gateY: number;
  endX: number;
  endY: number;
  startFrame: number;
  duration: number;
  text: string;
  color: string;
}> = ({ startX, startY, gateX, gateY, endX, endY, startFrame, duration, text, color }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  let cx: number, cy: number;
  if (t < 0.5) {
    const u = t / 0.5;
    cx = startX + (gateX - startX) * u;
    cy = startY + (gateY - startY) * u;
  } else {
    const u = (t - 0.5) / 0.5;
    cx = gateX + (endX - gateX) * u;
    cy = gateY + (endY - gateY) * u;
  }
  const opacity = interpolate(t, [0, 0.05, 0.95, 1], [0, 1, 1, 0]);
  return (
    <g style={{ opacity }}>
      {/* Bubble */}
      <rect x={cx - 60} y={cy - 60} width={120} height={32} rx={16} fill={color} />
      <text
        x={cx}
        y={cy - 38}
        textAnchor="middle"
        fontSize={16}
        fontWeight={700}
        fill="#FFFFFF"
        fontFamily={fontFamily}
      >
        {text}
      </text>
      <polygon points={`${cx - 6},${cy - 28} ${cx + 6},${cy - 28} ${cx},${cy - 18}`} fill={color} />
      {/* User dot */}
      <text x={cx} y={cy + 12} textAnchor="middle" fontSize={32} fontFamily={fontFamily}>
        🧑
      </text>
    </g>
  );
};

// ----- Scene 1 — NLB = Parking Attendant -----------------------------------

const SceneNLB: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneOpacity = interpolate(
    frame,
    [S1_HOLD_END - 30, S1_HOLD_END],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const titleAppear = spring({
    frame: frame - S1_TITLE_IN,
    fps,
    config: { damping: 14, stiffness: 120 },
  });
  const nodeAppear = (delay: number) =>
    spring({ frame: frame - S1_NODES_IN - delay, fps, config: { damping: 12, stiffness: 110 } });

  // Layout
  const clientsX = 280;
  const clientsY = [380, 540, 700];
  const gateX = 870;
  const gateY = 540;
  const vmsX = 1500;
  const vmsY = [380, 540, 700];

  // Edge progress (animate roughly with the cars)
  const edgeT = interpolate(
    frame,
    [S1_CARS_START - 10, S1_CARS_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 6 cars staggered through gate, distributed to 3 lots
  const carDuration = 70;
  const carStagger = 28;
  const cars = [
    { ci: 0, vi: 0 },
    { ci: 1, vi: 1 },
    { ci: 2, vi: 2 },
    { ci: 0, vi: 1 },
    { ci: 1, vi: 2 },
    { ci: 2, vi: 0 },
  ];

  return (
    <g opacity={sceneOpacity}>
      {/* Title */}
      <g transform={`translate(${CANVAS_W / 2} 130) scale(${titleAppear})`} style={{ opacity: titleAppear }}>
        <text textAnchor="middle" fontSize={62} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>
          Network Load Balancer = Parking Attendant
        </text>
        <text y={50} textAnchor="middle" fontSize={26} fontWeight={500} fill={SUBTEXT} fontFamily={fontFamily}>
          Layer 4 · Just checks IP : Port · Fast and dumb
        </text>
      </g>

      {/* Edges client → gate */}
      {clientsY.map((cy, i) => (
        <Edge
          key={`l-${i}`}
          x1={clientsX + 70}
          y1={cy}
          x2={gateX - 110}
          y2={gateY}
          progress={edgeT}
          color={NLB_COLOR}
        />
      ))}
      {/* Edges gate → vms */}
      {vmsY.map((vy, i) => (
        <Edge
          key={`r-${i}`}
          x1={gateX + 110}
          y1={gateY}
          x2={vmsX - 120}
          y2={vy}
          progress={edgeT}
          color={NLB_COLOR}
        />
      ))}

      {/* Clients */}
      {clientsY.map((cy, i) => (
        <Box
          key={`c-${i}`}
          x={clientsX}
          y={cy}
          w={170}
          h={90}
          label={`Client ${i + 1}`}
          emoji="🚗"
          appear={nodeAppear(i * 4)}
        />
      ))}

      {/* NLB Gate */}
      <Box
        x={gateX}
        y={gateY}
        w={260}
        h={170}
        label="NLB · Parking Gate"
        sublabel="Just checks IP:Port"
        emoji="🚧"
        appear={nodeAppear(20)}
        borderColor={NLB_COLOR}
      />

      {/* VMs / Parking lots */}
      {vmsY.map((vy, i) => (
        <Box
          key={`v-${i}`}
          x={vmsX}
          y={vy}
          w={200}
          h={90}
          label={`Lot ${String.fromCharCode(65 + i)} · VM ${i + 1}`}
          emoji="🅿️"
          appear={nodeAppear(30 + i * 4)}
        />
      ))}

      {/* Animated cars */}
      {cars.map((c, i) => (
        <Car
          key={i}
          startX={clientsX + 70}
          startY={clientsY[c.ci]}
          gateX={gateX}
          gateY={gateY}
          endX={vmsX - 100}
          endY={vmsY[c.vi]}
          startFrame={S1_CARS_START + i * carStagger}
          duration={carDuration}
        />
      ))}

      {/* Bottom caption */}
      <g
        transform={`translate(${CANVAS_W / 2} 940)`}
        style={{
          opacity: interpolate(
            frame,
            [S1_CARS_END - 30, S1_CARS_END + 10],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          ),
        }}
      >
        <rect x={-560} y={-40} width={1120} height={70} rx={12} fill="#FFFFFF" stroke={NLB_COLOR} strokeWidth={2} />
        <text textAnchor="middle" y={6} fontSize={24} fontWeight={700} fill={TEXT} fontFamily={fontFamily}>
          Same-color arrows: NLB doesn't care WHAT you're shopping for — only WHERE to send the packet.
        </text>
      </g>
    </g>
  );
};

// ----- Scene 2 — ALB = Information Desk ------------------------------------

const SceneALB: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneOpacity = interpolate(
    frame,
    [S2_START - 10, S2_START + 20],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const titleAppear = spring({
    frame: frame - S2_TITLE_IN,
    fps,
    config: { damping: 14, stiffness: 120 },
  });
  const nodeAppear = (delay: number) =>
    spring({ frame: frame - S2_NODES_IN - delay, fps, config: { damping: 12, stiffness: 110 } });

  const clientsX = 280;
  const clientsY = [380, 540, 700];
  const gateX = 870;
  const gateY = 540;
  const vmsX = 1520;
  const vmsY = [380, 540, 700];

  const edgeT = interpolate(
    frame,
    [S2_USERS_START - 10, S2_USERS_START + 40],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const routes = [
    { text: "/shoes", color: ALB_SHOES, vi: 0 },
    { text: "/food", color: ALB_FOOD, vi: 1 },
    { text: "/electronics", color: ALB_ELEC, vi: 2 },
  ];

  // Repeat each user twice for richer animation
  const userPlan = [
    ...routes.map((r, i) => ({ ...r, ci: i })),
    ...routes.map((r, i) => ({ ...r, ci: i })),
  ];
  const userDuration = 90;
  const userStagger = 38;

  return (
    <g opacity={sceneOpacity}>
      {/* Title */}
      <g transform={`translate(${CANVAS_W / 2} 130) scale(${titleAppear})`} style={{ opacity: titleAppear }}>
        <text textAnchor="middle" fontSize={62} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>
          Application Load Balancer = Info Desk
        </text>
        <text y={50} textAnchor="middle" fontSize={26} fontWeight={500} fill={SUBTEXT} fontFamily={fontFamily}>
          Layer 7 · Reads URL, headers, cookies · Smart routing
        </text>
      </g>

      {/* Edges client → desk (color per route) */}
      {routes.map((r, i) => (
        <Edge
          key={`l-${i}`}
          x1={clientsX + 70}
          y1={clientsY[i]}
          x2={gateX - 130}
          y2={gateY}
          progress={edgeT}
          color={r.color}
        />
      ))}
      {/* Edges desk → matching shop */}
      {routes.map((r, i) => (
        <Edge
          key={`r-${i}`}
          x1={gateX + 130}
          y1={gateY}
          x2={vmsX - 130}
          y2={vmsY[r.vi]}
          progress={edgeT}
          color={r.color}
        />
      ))}

      {/* Clients */}
      {routes.map((r, i) => (
        <Box
          key={`c-${i}`}
          x={clientsX}
          y={clientsY[i]}
          w={190}
          h={90}
          label={`User ${i + 1}`}
          sublabel={r.text}
          emoji="🧑"
          appear={nodeAppear(i * 4)}
          borderColor={r.color}
        />
      ))}

      {/* ALB Info Desk */}
      <Box
        x={gateX}
        y={gateY}
        w={300}
        h={180}
        label="ALB · Info Desk"
        sublabel="Reads URL path, headers, cookies"
        emoji="🛍️"
        appear={nodeAppear(20)}
        borderColor="#0F766E"
      />

      {/* Backend shops */}
      {[
        { label: "Shoes Server", emoji: "👟", color: ALB_SHOES },
        { label: "Food Server", emoji: "🍔", color: ALB_FOOD },
        { label: "Electronics Server", emoji: "💻", color: ALB_ELEC },
      ].map((s, i) => (
        <Box
          key={`v-${i}`}
          x={vmsX}
          y={vmsY[i]}
          w={240}
          h={90}
          label={s.label}
          emoji={s.emoji}
          appear={nodeAppear(30 + i * 4)}
          borderColor={s.color}
        />
      ))}

      {/* Animated users with bubbles */}
      {userPlan.map((u, i) => (
        <UserWithBubble
          key={i}
          startX={clientsX + 70}
          startY={clientsY[u.ci]}
          gateX={gateX}
          gateY={gateY}
          endX={vmsX - 110}
          endY={vmsY[u.vi]}
          startFrame={S2_USERS_START + i * userStagger}
          duration={userDuration}
          text={u.text}
          color={u.color}
        />
      ))}

      {/* Bottom caption */}
      <g
        transform={`translate(${CANVAS_W / 2} 940)`}
        style={{
          opacity: interpolate(
            frame,
            [S2_USERS_END - 30, S2_USERS_END + 10],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          ),
        }}
      >
        <rect x={-600} y={-40} width={1200} height={70} rx={12} fill="#FFFFFF" stroke="#0F766E" strokeWidth={2} />
        <text textAnchor="middle" y={6} fontSize={24} fontWeight={700} fill={TEXT} fontFamily={fontFamily}>
          Color-coded routes: ALB inspects each request and sends it to the matching backend.
        </text>
      </g>
    </g>
  );
};

// ----- Composition root ----------------------------------------------------

export const NlbVsAlbMallAnalogy: React.FC = () => {
  const frame = useCurrentFrame();
  const inSceneTwo = frame >= S2_START;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, fontFamily }}>
      <svg width={CANVAS_W} height={CANVAS_H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="mall-grid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#CBD5E1" strokeWidth="1" opacity="0.4" />
          </pattern>
        </defs>
        <rect width={CANVAS_W} height={CANVAS_H} fill="url(#mall-grid)" />
        {inSceneTwo ? <SceneALB /> : <SceneNLB />}
      </svg>

      <div
        style={{
          position: "absolute",
          top: 40,
          right: 60,
          padding: "10px 22px",
          borderRadius: 999,
          background: "#FFFFFF",
          border: `2px solid ${inSceneTwo ? "#0F766E" : NLB_COLOR}`,
          color: TEXT,
          fontWeight: 700,
          fontSize: 20,
        }}
      >
        🏬 Shopping Mall Analogy · L4 vs L7
      </div>
    </AbsoluteFill>
  );
};
