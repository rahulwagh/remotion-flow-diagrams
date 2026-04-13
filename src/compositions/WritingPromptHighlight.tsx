import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

// ─── Palette ─────────────────────────────────────────────────────────────────

const POPPY = "#E63946";   // marker red — high contrast on the dark terminal

// ─── Oval geometry ──────────────────────────────────────────────────────────
//
// Source image: 1669×1035, displayed via objectFit: contain on 1920×1080.
// Image scale = 1080 / 1035 = 1.043
// Image width on canvas = 1741, letterboxed by ~89.5px on each side.
// The highlighted prompt bar lives at roughly y = 393 in image coords
// → y_canvas ≈ (393 / 1035) * 1080 ≈ 410.

const OVAL_CX = 980;
const OVAL_CY = 410;
const OVAL_RX = 850;   // half-width — slightly wider than the text bar
const OVAL_RY = 60;    // half-height — taller than the text for breathing room

// Build the oval as 4 quarter-arcs starting from the top, drawn clockwise.
// This makes the stroke-dashoffset reveal animate from top → right → bottom →
// left → top, which reads as a natural marker stroke.
const OVAL_PATH =
  `M ${OVAL_CX} ${OVAL_CY - OVAL_RY} ` +
  `A ${OVAL_RX} ${OVAL_RY} 0 0 1 ${OVAL_CX + OVAL_RX} ${OVAL_CY} ` +
  `A ${OVAL_RX} ${OVAL_RY} 0 0 1 ${OVAL_CX} ${OVAL_CY + OVAL_RY} ` +
  `A ${OVAL_RX} ${OVAL_RY} 0 0 1 ${OVAL_CX - OVAL_RX} ${OVAL_CY} ` +
  `A ${OVAL_RX} ${OVAL_RY} 0 0 1 ${OVAL_CX} ${OVAL_CY - OVAL_RY}`;

// ─── Timeline ───────────────────────────────────────────────────────────────

const DRAW_S = 5;     // brief beat then the oval starts drawing
const DRAW_E = 29;    // 24 frames ≈ 0.8 s — very fast marker stroke

export const WRITING_PROMPT_HIGHLIGHT_TOTAL_FRAMES = 90;

// ─── Main ────────────────────────────────────────────────────────────────────

export const WritingPromptHighlight: React.FC = () => {
  const frame = useCurrentFrame();

  // Stroke-dashoffset reveal — 0 = nothing drawn, 1 = fully drawn
  const progress = interpolate(frame, [DRAW_S, DRAW_E], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <Img
        src={staticFile("claude-gemini-chatgpt/english-test-task.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
        }}
      />

      <svg
        style={{ position: "absolute", inset: 0 }}
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
      >
        <defs>
          <filter id="ovalGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g filter="url(#ovalGlow)">
          <path
            d={OVAL_PATH}
            stroke={POPPY}
            strokeWidth={8}
            fill="none"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - progress}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
