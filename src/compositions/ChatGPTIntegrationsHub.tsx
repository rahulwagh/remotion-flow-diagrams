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

const BG        = "#F5F7FA";
const INK       = "#1A1A1A";
const SOFT_INK  = "#5C5C5C";
const GPT_BRAND = "#10A37F";

// ─── Vertical layout (1080×1920) ─────────────────────────────────────────────

const W      = 1080;
const H      = 1920;
const GPT_CX = 540;
const GPT_CY = 960;
const GPT_R  = 110;

// ─── Integration data ───────────────────────────────────────────────────────

type Node = {
  cx: number;
  cy: number;
  brand: string;
  logo: string;
  label: string;
};

// Apps with ChatGPT built-in (incoming integrations)
const TOP_NODES: Node[] = [
  { cx: 540, cy: 240, brand: "#0078D4", logo: "popular-vendor-logo/microsoft.png",  label: "Microsoft 365" },
  { cx: 200, cy: 380, brand: "#1A1A1A", logo: "popular-vendor-logo/apple.png",      label: "Apple"          },
  { cx: 880, cy: 380, brand: "#4A154B", logo: "popular-vendor-logo/slack.png",      label: "Slack"          },
  { cx: 150, cy: 620, brand: "#1F1F1F", logo: "popular-vendor-logo/notion.png",     label: "Notion"         },
  { cx: 930, cy: 620, brand: "#00A1E0", logo: "popular-vendor-logo/salesforce.png", label: "Salesforce"     },
];

// Tools/services ChatGPT can call (outgoing integrations)
const BOT_NODES: Node[] = [
  { cx: 150, cy: 1300, brand: "#FF4A00", logo: "popular-vendor-logo/zapier.png",   label: "Zapier"  },
  { cx: 930, cy: 1300, brand: "#00C4CC", logo: "popular-vendor-logo/canva.png",    label: "Canva"   },
  { cx: 200, cy: 1540, brand: "#DD1100", logo: "popular-vendor-logo/wolfram.png",  label: "Wolfram" },
  { cx: 880, cy: 1540, brand: "#95BF47", logo: "popular-vendor-logo/shopify.png",  label: "Shopify" },
  { cx: 540, cy: 1640, brand: "#003B95", logo: "popular-vendor-logo/expedia.png",  label: "Expedia" },
];

// ─── Timeline ────────────────────────────────────────────────────────────────

const HEADER_S    = 0;
const GPT_IN_S    = 28;
const TOP_ROUTE_S = 60;
const ROUTE_GAP   = 6;
const ROUTE_DUR   = 30;
const TOP_NODE_S  = 80;
const BOT_ROUTE_S = 160;
const BOT_NODE_S  = 180;
const CTA_S       = 270;

export const CHATGPT_INTEGRATIONS_TOTAL_FRAMES = 420;

// ─── AnimatedPath (route-web-flow pattern) ──────────────────────────────────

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

// ─── Vertical bezier route helpers ──────────────────────────────────────────
// Control points sit at the midpoint y, same x as endpoints — gives a smooth
// vertical-flow curve that converges into the ChatGPT hub.

const topRoute = (ax: number, ay: number) => {
  const my = Math.round((ay + GPT_CY) / 2);
  return `M ${ax},${ay} C ${ax},${my} ${GPT_CX},${my} ${GPT_CX},${GPT_CY}`;
};

const botRoute = (bx: number, by: number) => {
  const my = Math.round((GPT_CY + by) / 2);
  return `M ${GPT_CX},${GPT_CY} C ${GPT_CX},${my} ${bx},${my} ${bx},${by}`;
};

// ─── Integration node ───────────────────────────────────────────────────────

const IntegrationNode: React.FC<{ node: Node; scale: number }> = ({
  node,
  scale,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: node.cx - 60,
        top: node.cy - 60,
        width: 120,
        opacity: scale,
        transform: `scale(${scale})`,
        transformOrigin: "center top",
      }}
    >
      <div
        style={{
          width: 120,
          height: 120,
          borderRadius: "50%",
          backgroundColor: "#FFFFFF",
          border: `4px solid ${node.brand}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 12px 32px ${node.brand}44, 0 0 0 1px rgba(0,0,0,0.06)`,
        }}
      >
        <Img
          src={staticFile(node.logo)}
          style={{
            width: 70,
            height: 70,
            objectFit: "contain",
          }}
        />
      </div>
      <div
        style={{
          marginTop: 12,
          textAlign: "center",
          fontSize: 22,
          fontWeight: 800,
          color: INK,
          whiteSpace: "nowrap",
        }}
      >
        {node.label}
      </div>
    </div>
  );
};

// ─── Main composition ───────────────────────────────────────────────────────

export const ChatGPTIntegrationsHub: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Header fade-in
  const headerP = interpolate(frame, [HEADER_S, HEADER_S + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ChatGPT center spring
  const gptP = spring({
    frame,
    fps,
    delay: GPT_IN_S,
    config: { damping: 14, stiffness: 130 },
  });

  // Top node springs (staggered)
  const topP = TOP_NODES.map((_, i) =>
    spring({
      frame,
      fps,
      delay: TOP_NODE_S + i * ROUTE_GAP,
      config: { damping: 14, stiffness: 150 },
    })
  );

  // Bottom node springs (staggered)
  const botP = BOT_NODES.map((_, i) =>
    spring({
      frame,
      fps,
      delay: BOT_NODE_S + i * ROUTE_GAP,
      config: { damping: 14, stiffness: 150 },
    })
  );

  // CTA fade-in
  const ctaP = interpolate(frame, [CTA_S, CTA_S + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{ backgroundColor: BG, fontFamily: "Inter, sans-serif" }}
    >
      {/* ── Sound effects ── */}
      <Sequence from={GPT_IN_S} durationInFrames={20}>
        <Audio src={staticFile("sfx/card-pop.wav")} volume={0.42} />
      </Sequence>
      {TOP_NODES.map((_, i) => (
        <Sequence
          key={`tsfx-${i}`}
          from={TOP_NODE_S + i * ROUTE_GAP}
          durationInFrames={16}
        >
          <Audio src={staticFile("sfx/card-pop.wav")} volume={0.28} />
        </Sequence>
      ))}
      {BOT_NODES.map((_, i) => (
        <Sequence
          key={`bsfx-${i}`}
          from={BOT_NODE_S + i * ROUTE_GAP}
          durationInFrames={16}
        >
          <Audio src={staticFile("sfx/card-pop.wav")} volume={0.28} />
        </Sequence>
      ))}

      {/* ── Header ── */}
      <div
        style={{
          position: "absolute",
          top: 60,
          left: 40,
          right: 40,
          textAlign: "center",
          opacity: headerP,
          transform: `translateY(${(1 - headerP) * -10}px)`,
        }}
      >
        <div
          style={{
            fontSize: 16,
            fontWeight: 800,
            color: GPT_BRAND,
            letterSpacing: 4,
            textTransform: "uppercase",
            marginBottom: 8,
          }}
        >
          Where ChatGPT Wins
        </div>
        <div
          style={{
            fontSize: 42,
            fontWeight: 800,
            color: INK,
            letterSpacing: "-0.5px",
            lineHeight: 1.15,
          }}
        >
          Plugged into{" "}
          <span style={{ color: GPT_BRAND }}>everything.</span>
        </div>
      </div>

      {/* ── SVG: routes + glow + junction dots ── */}
      <svg
        style={{ position: "absolute", inset: 0 }}
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
      >
        <defs>
          <filter
            id="gptHubGlow"
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Glow pass — top routes */}
        <g filter="url(#gptHubGlow)">
          {TOP_NODES.map((n, i) => (
            <AnimatedPath
              key={`tg-${i}`}
              d={topRoute(n.cx, n.cy)}
              color={GPT_BRAND}
              strokeWidth={10}
              startFrame={TOP_ROUTE_S + i * ROUTE_GAP}
              endFrame={TOP_ROUTE_S + i * ROUTE_GAP + ROUTE_DUR}
              opacity={0.18}
            />
          ))}
        </g>
        {/* Main lines — top routes */}
        {TOP_NODES.map((n, i) => (
          <AnimatedPath
            key={`tm-${i}`}
            d={topRoute(n.cx, n.cy)}
            color={GPT_BRAND}
            strokeWidth={3.5}
            startFrame={TOP_ROUTE_S + i * ROUTE_GAP}
            endFrame={TOP_ROUTE_S + i * ROUTE_GAP + ROUTE_DUR}
          />
        ))}

        {/* Glow pass — bottom routes */}
        <g filter="url(#gptHubGlow)">
          {BOT_NODES.map((n, i) => (
            <AnimatedPath
              key={`bg-${i}`}
              d={botRoute(n.cx, n.cy)}
              color={GPT_BRAND}
              strokeWidth={10}
              startFrame={BOT_ROUTE_S + i * ROUTE_GAP}
              endFrame={BOT_ROUTE_S + i * ROUTE_GAP + ROUTE_DUR}
              opacity={0.18}
            />
          ))}
        </g>
        {/* Main lines — bottom routes */}
        {BOT_NODES.map((n, i) => (
          <AnimatedPath
            key={`bm-${i}`}
            d={botRoute(n.cx, n.cy)}
            color={GPT_BRAND}
            strokeWidth={3.5}
            startFrame={BOT_ROUTE_S + i * ROUTE_GAP}
            endFrame={BOT_ROUTE_S + i * ROUTE_GAP + ROUTE_DUR}
          />
        ))}

        {/* Junction dots at every node endpoint */}
        {TOP_NODES.map((n, i) => {
          const start = TOP_ROUTE_S + i * ROUTE_GAP + ROUTE_DUR - 6;
          const p = interpolate(frame, [start, start + 8], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <circle
              key={`td-${i}`}
              cx={n.cx}
              cy={n.cy}
              r={6}
              fill={GPT_BRAND}
              opacity={p * 0.85}
            />
          );
        })}
        {BOT_NODES.map((n, i) => {
          const start = BOT_ROUTE_S + i * ROUTE_GAP + ROUTE_DUR - 6;
          const p = interpolate(frame, [start, start + 8], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <circle
              key={`bd-${i}`}
              cx={n.cx}
              cy={n.cy}
              r={6}
              fill={GPT_BRAND}
              opacity={p * 0.85}
            />
          );
        })}

        {/* Center hub origin dot */}
        <circle
          cx={GPT_CX}
          cy={GPT_CY}
          r={9}
          fill={GPT_BRAND}
          opacity={gptP * 0.7}
        />
      </svg>

      {/* ── ChatGPT center hub ── */}
      <div
        style={{
          position: "absolute",
          left: GPT_CX - GPT_R,
          top: GPT_CY - GPT_R,
          width: GPT_R * 2,
          height: GPT_R * 2,
          borderRadius: "50%",
          backgroundColor: "#FFFFFF",
          border: `6px solid ${GPT_BRAND}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          boxShadow: `0 18px 60px ${GPT_BRAND}55, 0 0 0 1px rgba(0,0,0,0.04)`,
          opacity: gptP,
          transform: `scale(${gptP})`,
        }}
      >
        <Img
          src={staticFile("logo/chat-gpt.png")}
          style={{ width: 96, height: 96, objectFit: "contain" }}
        />
        <div style={{ fontSize: 18, fontWeight: 800, color: INK }}>
          ChatGPT
        </div>
      </div>

      {/* ── Top integration nodes ── */}
      {TOP_NODES.map((n, i) => (
        <IntegrationNode key={`tn-${i}`} node={n} scale={topP[i]} />
      ))}

      {/* ── Bottom integration nodes ── */}
      {BOT_NODES.map((n, i) => (
        <IntegrationNode key={`bn-${i}`} node={n} scale={botP[i]} />
      ))}

      {/* ── CTA ── */}
      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: 40,
          right: 40,
          textAlign: "center",
          opacity: ctaP,
          transform: `translateY(${(1 - ctaP) * 12}px)`,
        }}
      >
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: SOFT_INK,
            lineHeight: 1.4,
          }}
        >
          Gemini and Claude don’t come close to{" "}
          <span style={{ color: INK, fontWeight: 800 }}>this ecosystem.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
