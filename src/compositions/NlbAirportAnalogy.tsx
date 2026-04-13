import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CANVAS_H,
  CANVAS_W,
  SCENE_A_HOLD_END,
  SCENE_A_NODES_IN,
  SCENE_A_PLANE_END,
  SCENE_A_PLANE_START,
  SCENE_A_TITLE_IN,
  SCENE_B_HOLD_END,
  SCENE_B_HUB_GLOW,
  SCENE_B_NODES_IN,
  SCENE_B_PLANE1_END,
  SCENE_B_PLANE1_START,
  SCENE_B_PLANE2_END,
  SCENE_B_PLANE2_START,
  SCENE_B_START,
  SCENE_B_TITLE_IN,
  TOTAL_FRAMES,
  X_CLIENT,
  X_DEST,
  X_MIDDLE,
  Y_FLIGHT,
} from "../data/nlbAirportAnalogy";

const fontFamily = "Inter, system-ui, -apple-system, sans-serif";

// Light theme tokens (GCP)
const BG = "#F0F4F8";
const TEXT = "#1E293B";
const SUBTEXT = "#475569";
const ACCENT = "#FF42A1";
const RUNWAY = "#94A3B8";
const HUB_GLOW = "#8B5CF6";

export const NLB_AIRPORT_ANALOGY_TOTAL_FRAMES = TOTAL_FRAMES;

// ----- Reusable bits -------------------------------------------------------

const Plane: React.FC<{ x: number; y: number; angle?: number; opacity?: number }> = ({
  x,
  y,
  angle = 0,
  opacity = 1,
}) => (
  <g
    transform={`translate(${x} ${y}) rotate(${angle})`}
    style={{ opacity, filter: "drop-shadow(0 4px 6px rgba(15,23,42,0.25))" }}
  >
    {/* Stylized plane silhouette pointing right */}
    <path
      d="M -36 0
         L -8 -6
         L 4 -22 L 12 -22 L 6 -6
         L 28 -6
         L 36 0
         L 28 6
         L 6 6 L 12 22 L 4 22 L -8 6
         Z"
      fill="#1E293B"
      stroke="#FF42A1"
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
  </g>
);

const Airport: React.FC<{
  x: number;
  y: number;
  label: string;
  sublabel: string;
  iconHref?: string;
  emoji?: string;
  appear: number; // 0..1
  glow?: number; // 0..1 extra glow
  highlight?: string;
}> = ({ x, y, label, sublabel, iconHref, emoji, appear, glow = 0, highlight = ACCENT }) => {
  const size = 150;
  return (
    <g
      transform={`translate(${x} ${y}) scale(${appear})`}
      style={{ opacity: appear, transformOrigin: `${x}px ${y}px` }}
    >
      {/* Glow ring */}
      {glow > 0 && (
        <circle
          cx={0}
          cy={-10}
          r={95 + glow * 18}
          fill="none"
          stroke={HUB_GLOW}
          strokeWidth={4}
          opacity={0.35 + glow * 0.4}
        />
      )}
      {/* Pad / airfield circle */}
      <circle cx={0} cy={-10} r={78} fill="#FFFFFF" stroke={highlight} strokeWidth={3} strokeDasharray="6 6" />
      {/* Icon */}
      {iconHref ? (
        <image href={staticFile(iconHref)} x={-36} y={-46} width={72} height={72} />
      ) : (
        <text
          x={0}
          y={6}
          fontSize={56}
          textAnchor="middle"
          fontFamily={fontFamily}
        >
          {emoji}
        </text>
      )}
      {/* Label */}
      <text
        x={0}
        y={92}
        textAnchor="middle"
        fontFamily={fontFamily}
        fontSize={22}
        fontWeight={700}
        fill={TEXT}
      >
        {label}
      </text>
      <text
        x={0}
        y={116}
        textAnchor="middle"
        fontFamily={fontFamily}
        fontSize={16}
        fontWeight={500}
        fill={SUBTEXT}
      >
        {sublabel}
      </text>
    </g>
  );
};

// Dashed runway line between two points with progressive draw
const Runway: React.FC<{
  x1: number;
  x2: number;
  y: number;
  progress: number; // 0..1 for whole route
  showArrow?: boolean;
}> = ({ x1, x2, y, progress, showArrow = true }) => {
  const length = x2 - x1;
  const drawn = length * progress;
  return (
    <g>
      <line
        x1={x1}
        y1={y}
        x2={x2}
        y2={y}
        stroke={RUNWAY}
        strokeWidth={3}
        strokeDasharray="2 14"
        opacity={0.5}
      />
      <line
        x1={x1}
        y1={y}
        x2={x1 + drawn}
        y2={y}
        stroke={ACCENT}
        strokeWidth={4}
        strokeDasharray="14 10"
      />
      {showArrow && progress > 0.02 && (
        <polygon
          points={`${x1 + drawn},${y - 8} ${x1 + drawn + 14},${y} ${x1 + drawn},${y + 8}`}
          fill={ACCENT}
        />
      )}
    </g>
  );
};

// ----- Scene A — Passthrough = Direct Flight -------------------------------

const SceneA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneOpacity = interpolate(
    frame,
    [SCENE_A_HOLD_END - 30, SCENE_A_HOLD_END],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const titleAppear = spring({
    frame: frame - SCENE_A_TITLE_IN,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const nodeAppear = (delay: number) =>
    spring({ frame: frame - SCENE_A_NODES_IN - delay, fps, config: { damping: 12, stiffness: 110 } });

  // Plane progress 0..1 from client → destination (passes straight through ATC)
  const planeT = interpolate(
    frame,
    [SCENE_A_PLANE_START, SCENE_A_PLANE_END],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const planeX = X_CLIENT + (X_DEST - X_CLIENT) * planeT;
  // Subtle arc — rise then fall
  const planeY = Y_FLIGHT - Math.sin(planeT * Math.PI) * 70 - 40;
  const planeAngle = Math.cos(planeT * Math.PI) * -8;
  const planeOpacity = interpolate(planeT, [0, 0.05, 0.95, 1], [0, 1, 1, 0]);

  return (
    <g opacity={sceneOpacity}>
      {/* Title */}
      <g transform={`translate(${CANVAS_W / 2} 140) scale(${titleAppear})`} style={{ opacity: titleAppear }}>
        <text
          textAnchor="middle"
          fontFamily={fontFamily}
          fontSize={64}
          fontWeight={800}
          fill={TEXT}
        >
          Passthrough = Direct Flight
        </text>
        <text
          y={56}
          textAnchor="middle"
          fontFamily={fontFamily}
          fontSize={28}
          fontWeight={500}
          fill={SUBTEXT}
        >
          Air Traffic Control assigns the runway — but never touches the plane
        </text>
      </g>

      {/* Runway path */}
      <g style={{ opacity: nodeAppear(0) }}>
        <Runway x1={X_CLIENT + 90} x2={X_DEST - 90} y={Y_FLIGHT} progress={planeT} />
      </g>

      {/* ATC tower marker (middle, smaller — does not handle the plane) */}
      <g transform={`translate(${X_MIDDLE} ${Y_FLIGHT - 170}) scale(${nodeAppear(40)})`} style={{ opacity: nodeAppear(40) }}>
        <rect x={-70} y={-30} width={140} height={60} rx={10} fill="#FFFFFF" stroke={SUBTEXT} strokeWidth={2} strokeDasharray="4 4" />
        <text textAnchor="middle" y={-4} fontFamily={fontFamily} fontSize={18} fontWeight={700} fill={TEXT}>
          ATC Tower
        </text>
        <text textAnchor="middle" y={18} fontFamily={fontFamily} fontSize={14} fill={SUBTEXT}>
          (Passthrough LB)
        </text>
        {/* Tether line down to runway */}
        <line x1={0} y1={30} x2={0} y2={150} stroke={SUBTEXT} strokeWidth={1.5} strokeDasharray="3 6" opacity={0.5} />
      </g>

      {/* Client airport */}
      <Airport
        x={X_CLIENT}
        y={Y_FLIGHT + 60}
        label="Client"
        sublabel="Origin city"
        emoji="🛫"
        appear={nodeAppear(0)}
      />

      {/* Destination — Backend VM (Compute Engine icon) */}
      <Airport
        x={X_DEST}
        y={Y_FLIGHT + 60}
        label="Backend VM"
        sublabel="Sees original client"
        iconHref="icons/gcp/compute_engine.svg"
        appear={nodeAppear(20)}
      />

      {/* Plane in flight */}
      <Plane x={planeX} y={planeY} angle={planeAngle} opacity={planeOpacity} />

      {/* Bottom caption */}
      <g
        transform={`translate(${CANVAS_W / 2} 940)`}
        style={{
          opacity: interpolate(
            frame,
            [SCENE_A_PLANE_END - 20, SCENE_A_PLANE_END + 10],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          ),
        }}
      >
        <rect x={-540} y={-40} width={1080} height={70} rx={12} fill="#FFFFFF" stroke={ACCENT} strokeWidth={2} />
        <text textAnchor="middle" y={6} fontFamily={fontFamily} fontSize={24} fontWeight={700} fill={TEXT}>
          Same plane. Same passenger. Backend sees the client's real source IP.
        </text>
      </g>
    </g>
  );
};

// ----- Scene B — Proxy = Connecting Flight via Hub -------------------------

const SceneB: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneOpacity = interpolate(
    frame,
    [SCENE_B_START - 10, SCENE_B_START + 20, SCENE_B_HOLD_END - 30, SCENE_B_HOLD_END],
    [0, 1, 1, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const titleAppear = spring({
    frame: frame - SCENE_B_TITLE_IN,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const nodeAppear = (delay: number) =>
    spring({ frame: frame - SCENE_B_NODES_IN - delay, fps, config: { damping: 12, stiffness: 110 } });

  // Leg 1 — client → hub
  const t1 = interpolate(frame, [SCENE_B_PLANE1_START, SCENE_B_PLANE1_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p1x = X_CLIENT + (X_MIDDLE - X_CLIENT) * t1;
  const p1y = Y_FLIGHT - Math.sin(t1 * Math.PI) * 80 - 30;
  const p1Angle = Math.cos(t1 * Math.PI) * -8;
  const p1Opacity = interpolate(t1, [0, 0.05, 0.95, 1], [0, 1, 1, 0]);

  // Hub glow during swap (after leg 1 lands)
  const hubGlow = interpolate(
    frame,
    [SCENE_B_HUB_GLOW, SCENE_B_HUB_GLOW + 30, SCENE_B_PLANE2_START + 20, SCENE_B_PLANE2_START + 40],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Leg 2 — hub → destination (a NEW plane)
  const t2 = interpolate(frame, [SCENE_B_PLANE2_START, SCENE_B_PLANE2_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p2x = X_MIDDLE + (X_DEST - X_MIDDLE) * t2;
  const p2y = Y_FLIGHT - Math.sin(t2 * Math.PI) * 80 - 30;
  const p2Angle = Math.cos(t2 * Math.PI) * -8;
  const p2Opacity = interpolate(t2, [0, 0.05, 0.95, 1], [0, 1, 1, 0]);

  return (
    <g opacity={sceneOpacity}>
      {/* Title */}
      <g transform={`translate(${CANVAS_W / 2} 140) scale(${titleAppear})`} style={{ opacity: titleAppear }}>
        <text
          textAnchor="middle"
          fontFamily={fontFamily}
          fontSize={64}
          fontWeight={800}
          fill={TEXT}
        >
          Proxy = Connecting Flight via Hub
        </text>
        <text
          y={56}
          textAnchor="middle"
          fontFamily={fontFamily}
          fontSize={28}
          fontWeight={500}
          fill={SUBTEXT}
        >
          Hub deplanes you, runs security, then puts you on a new plane
        </text>
      </g>

      {/* Two runway segments */}
      <g style={{ opacity: nodeAppear(0) }}>
        <Runway x1={X_CLIENT + 90} x2={X_MIDDLE - 90} y={Y_FLIGHT} progress={t1} />
        <Runway x1={X_MIDDLE + 90} x2={X_DEST - 90} y={Y_FLIGHT} progress={t2} />
      </g>

      {/* Client airport */}
      <Airport
        x={X_CLIENT}
        y={Y_FLIGHT + 60}
        label="Client"
        sublabel="Original passenger"
        emoji="🛫"
        appear={nodeAppear(0)}
      />

      {/* Hub airport — Cloud Load Balancing icon, glows during swap */}
      <Airport
        x={X_MIDDLE}
        y={Y_FLIGHT + 60}
        label="Hub Airport"
        sublabel="Proxy LB · SSL · Headers"
        iconHref="icons/gcp/cloud_load_balancing.svg"
        appear={nodeAppear(20)}
        glow={hubGlow}
        highlight={HUB_GLOW}
      />

      {/* Destination Backend VM */}
      <Airport
        x={X_DEST}
        y={Y_FLIGHT + 60}
        label="Backend VM"
        sublabel="Sees Hub's IP, not client"
        iconHref="icons/gcp/compute_engine.svg"
        appear={nodeAppear(40)}
      />

      {/* Plane 1 (leg 1) */}
      <Plane x={p1x} y={p1y} angle={p1Angle} opacity={p1Opacity} />

      {/* "Swap" beat callout above hub */}
      <g
        transform={`translate(${X_MIDDLE} ${Y_FLIGHT - 200})`}
        style={{ opacity: hubGlow }}
      >
        <rect x={-180} y={-32} width={360} height={56} rx={28} fill={HUB_GLOW} />
        <text
          textAnchor="middle"
          y={6}
          fontFamily={fontFamily}
          fontSize={22}
          fontWeight={700}
          fill="#FFFFFF"
        >
          🔁  Security check · swap plane
        </text>
      </g>

      {/* Plane 2 (leg 2) */}
      <Plane x={p2x} y={p2y} angle={p2Angle} opacity={p2Opacity} />

      {/* Bottom caption */}
      <g
        transform={`translate(${CANVAS_W / 2} 940)`}
        style={{
          opacity: interpolate(
            frame,
            [SCENE_B_PLANE2_END - 20, SCENE_B_PLANE2_END + 10],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          ),
        }}
      >
        <rect x={-580} y={-40} width={1160} height={70} rx={12} fill="#FFFFFF" stroke={HUB_GLOW} strokeWidth={2} />
        <text textAnchor="middle" y={6} fontFamily={fontFamily} fontSize={24} fontWeight={700} fill={TEXT}>
          New plane from the Hub. Backend never sees the original client's source IP.
        </text>
      </g>
    </g>
  );
};

// ----- Composition root ----------------------------------------------------

export const NlbAirportAnalogy: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, fontFamily }}>
      {/* Faint world-map grid backdrop */}
      <svg width={CANVAS_W} height={CANVAS_H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#CBD5E1" strokeWidth="1" opacity="0.4" />
          </pattern>
        </defs>
        <rect width={CANVAS_W} height={CANVAS_H} fill="url(#grid)" />

        {/* Render only the active scene to keep the canvas clean */}
        {frame < SCENE_B_START ? <SceneA /> : <SceneB />}
      </svg>

      {/* Top-right scene tag */}
      <div
        style={{
          position: "absolute",
          top: 40,
          right: 60,
          padding: "10px 22px",
          borderRadius: 999,
          background: "#FFFFFF",
          border: `2px solid ${frame < SCENE_B_START ? ACCENT : HUB_GLOW}`,
          color: TEXT,
          fontWeight: 700,
          fontSize: 20,
        }}
      >
        Google Cloud · Network Load Balancing
      </div>
    </AbsoluteFill>
  );
};
