import React from "react";
import {
  AbsoluteFill,
  Audio,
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
const ACCENT   = "#D97757";   // Claude orange — anchors the big quote mark + rule

// ─── Timeline ────────────────────────────────────────────────────────────────

const MARK_S = 8;
const TEXT_S = 30;   const TEXT_E = 72;
const RULE_S = 104;  const RULE_E = 144;
const ATTR_S = 144;  const ATTR_E = 174;

export const WRITING_TEST_PROMPT_TOTAL_FRAMES = 360;

// ─── Main ────────────────────────────────────────────────────────────────────

export const WritingTestPrompt: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Big decorative quote mark — springs in
  const markP = spring({
    frame,
    fps,
    delay: MARK_S,
    config: { damping: 16, stiffness: 110 },
  });

  // Quote text fade-up
  const textP = interpolate(frame, [TEXT_S, TEXT_E], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Horizontal rule scales out from the center
  const ruleP = interpolate(frame, [RULE_S, RULE_E], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Attribution fade-up
  const attrP = interpolate(frame, [ATTR_S, ATTR_E], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{ backgroundColor: BG, fontFamily: "Inter, sans-serif" }}
    >
      {/* ── SFX: one soft pop when the quote mark lands ── */}
      <Sequence from={MARK_S} durationInFrames={20}>
        <Audio src={staticFile("sfx/card-pop.wav")} volume={0.3} />
      </Sequence>

      {/* ── Centered quote block ── */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          transform: "translateY(-55%)",
          textAlign: "center",
        }}
      >
        {/* Big decorative opening quote mark */}
        <div
          style={{
            fontSize: 260,
            fontWeight: 900,
            color: ACCENT,
            opacity: markP * 0.9,
            transform: `scale(${0.6 + markP * 0.4})`,
            lineHeight: 0.78,
            marginBottom: 18,
            fontFamily: "Georgia, 'Times New Roman', serif",
            letterSpacing: -8,
          }}
        >
          “
        </div>

        {/* Quote text */}
        <div
          style={{
            opacity: textP,
            transform: `translateY(${(1 - textP) * 18}px)`,
            fontSize: 54,
            fontWeight: 500,
            fontStyle: "italic",
            color: INK,
            maxWidth: 1500,
            margin: "0 auto",
            lineHeight: 1.42,
            letterSpacing: "-0.4px",
            padding: "0 80px",
          }}
        >
          Write a 3-paragraph email to a client explaining a project delay
          — be direct, empathetic, and not defensive.
        </div>

        {/* Horizontal rule under the quote */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: 56,
            marginBottom: 26,
          }}
        >
          <div
            style={{
              width: 220,
              height: 2,
              backgroundColor: ACCENT,
              transform: `scaleX(${ruleP})`,
              transformOrigin: "center",
              opacity: 0.85,
            }}
          />
        </div>

        {/* Attribution */}
        <div
          style={{
            opacity: attrP,
            transform: `translateY(${(1 - attrP) * 8}px)`,
            fontSize: 18,
            fontWeight: 800,
            color: SOFT_INK,
            letterSpacing: 6,
            textTransform: "uppercase",
          }}
        >
          — The Writing Test Prompt
        </div>
      </div>
    </AbsoluteFill>
  );
};
