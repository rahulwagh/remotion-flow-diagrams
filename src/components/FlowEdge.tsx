import React from 'react';
import { useCurrentFrame, interpolate } from 'remotion';

interface FlowEdgeProps {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  delay: number;
  label?: string;
  theme: 'dark' | 'light';
}

const THEME = {
  dark:  { badgeBg: 'rgba(15,23,42,0.92)',    badgeText: 'white',    badgeBorder: 'rgba(255,255,255,0.3)' },
  light: { badgeBg: 'rgba(255,255,255,0.95)', badgeText: '#1E293B',  badgeBorder: 'rgba(0,0,0,0.2)'       },
};

// Badge sizing constants — TODO: adjust to taste
const FONT_SIZE = 17;
const CHAR_WIDTH = 9;       // approx px per character at FONT_SIZE with Inter
const PILL_PAD_X = 20;      // horizontal padding inside the pill
const PILL_H = 38;          // pill height
const PILL_RX = PILL_H / 2; // fully rounded ends
const TRI_H = 20;           // height of the downward triangle pointer
const TRI_W = 16;           // base width of the triangle pointer
const BADGE_LIFT = 80;      // px from line midpoint up to the triangle tip

export const FlowEdge: React.FC<FlowEdgeProps> = ({
  id,
  fromX,
  fromY,
  toX,
  toY,
  delay,
  label,
  theme,
}) => {
  const t = THEME[theme];
  const frame = useCurrentFrame();

  const length = Math.sqrt((toX - fromX) ** 2 + (toY - fromY) ** 2);

  // Line draws in over 25 frames
  const lineProgress = interpolate(frame - delay, [0, 25], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Badge pops in after the line finishes
  const badgeOpacity = interpolate(frame - delay, [22, 34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const badgeScale = interpolate(frame - delay, [22, 34], [0.5, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (lineProgress === 0) return null;

  // Midpoint of the edge
  const midX = (fromX + toX) / 2;
  const midY = (fromY + toY) / 2;

  const pillW = label ? Math.max(label.length * CHAR_WIDTH + PILL_PAD_X * 2, 100) : 0;

  // Stack upward from the line: tip → triangle → pill
  // This guarantees the pill is always (BADGE_LIFT + TRI_H) px above the line.
  const triTipY   = midY - BADGE_LIFT;          // triangle tip, near the line
  const triBaseY  = triTipY - TRI_H;            // triangle base = pill bottom
  const pillY     = triBaseY - PILL_H;          // pill top
  const pillCenterY = triBaseY - PILL_H / 2;    // pill centre (for scale transform)
  const pillX     = midX - pillW / 2;

  return (
    <svg
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        overflow: 'visible',
        pointerEvents: 'none',
      }}
      viewBox="0 0 1920 1080"
    >
      <defs>
        <marker
          id={`arrowhead-${id}`}
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon points="0 0, 10 3.5, 0 7" fill="#FF42A1" />
        </marker>
        {/* Drop shadow filter for the badge */}
        <filter id={`shadow-${id}`} x="-20%" y="-30%" width="140%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="6" floodColor="rgba(0,0,0,0.6)" />
        </filter>
      </defs>

      {/* ── Arrow line ── */}
      <line
        x1={fromX}
        y1={fromY}
        x2={toX}
        y2={toY}
        stroke="#FF42A1"
        strokeWidth={2.5}
        strokeDasharray={length}
        strokeDashoffset={length * (1 - lineProgress)}
        markerEnd={`url(#arrowhead-${id})`}
      />

      {/* ── Tooltip badge ── */}
      {label && badgeOpacity > 0 && (
        // Scale from the badge center so it pops in place
        <g
          transform={`translate(${midX}, ${pillCenterY}) scale(${badgeScale}) translate(${-midX}, ${-pillCenterY})`}
          opacity={badgeOpacity}
          filter={`url(#shadow-${id})`}
        >
          {/* Pill background */}
          <rect
            x={pillX}
            y={pillY}
            width={pillW}
            height={PILL_H}
            rx={PILL_RX}
            ry={PILL_RX}
            fill={t.badgeBg}
            stroke={t.badgeBorder}
            strokeWidth={1.5}
          />

          {/* Triangle pointer */}
          <polygon
            points={`
              ${midX - TRI_W / 2},${triBaseY}
              ${midX + TRI_W / 2},${triBaseY}
              ${midX},${triTipY}
            `}
            fill={t.badgeBg}
            stroke={t.badgeBorder}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          {/* Cover the triangle's top edge where it meets the pill */}
          <line
            x1={midX - TRI_W / 2 + 1}
            y1={triBaseY}
            x2={midX + TRI_W / 2 - 1}
            y2={triBaseY}
            stroke={t.badgeBg}
            strokeWidth={3}
          />

          {/* Label text */}
          <text
            x={midX}
            y={pillCenterY + FONT_SIZE / 2 - 1}
            fill={t.badgeText}
            fontSize={FONT_SIZE}
            fontWeight="700"
            textAnchor="middle"
            fontFamily="Inter, system-ui, sans-serif"
            letterSpacing="0.3"
          >
            {label}
          </text>
        </g>
      )}
    </svg>
  );
};
