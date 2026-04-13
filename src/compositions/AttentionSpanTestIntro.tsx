import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ─── Palette ─────────────────────────────────────────────────────────────────

const BG_OUTER = "#000000";   // outer canvas — right half stays empty
const BG_INNER = "#0B1220";   // left-half background
const INK      = "#F1F5F9";
const SOFT_INK = "#94A3B8";
const ACCENT   = "#00E5FF";   // cyan tech accent — drives the memory liquid
const REC_RED  = "#EF4444";

// ─── Layout (left half only) ────────────────────────────────────────────────

const LEFT_W   = 960;
const LEFT_CX  = LEFT_W / 2;   // 480

// Test tube
const TUBE_W      = 280;
const TUBE_TOP_Y  = 350;
const TUBE_BOT_Y  = 850;
const TUBE_LEFT   = LEFT_CX - TUBE_W / 2;   // 340
const TUBE_H      = TUBE_BOT_Y - TUBE_TOP_Y;

// ─── Falling token cascade ──────────────────────────────────────────────────

const NUM_TOKENS = 32;

const TOKEN_LABELS = [
  "the", "and", "API", "you", "for", "what", "how", "new",
  "GPT", "now", "test", "task", "data", "code", "chat", "ask",
  "say", "do",  "this", "that", "lol", "json", "func", "var",
  "let", "if",  "else", "loop", "page", "file", "html", "npm",
];

const TOKEN_COLORS = [ACCENT, "#10B981", "#FCA86B", "#EC4899", "#A78BFA"];

const TOKENS = Array.from({ length: NUM_TOKENS }, (_, i) => {
  // Spread token x positions across the tube width with slight overflow
  const xJitter = (i * 47) % (TUBE_W - 20);
  return {
    x:      TUBE_LEFT + 10 + xJitter,
    offset: (i * 11) % 80,                  // staggered initial drop
    period: 32 + ((i * 13) % 28),           // varied falling speed
    label:  TOKEN_LABELS[i % TOKEN_LABELS.length],
    color:  TOKEN_COLORS[i % TOKEN_COLORS.length],
    rot:    ((i * 37) % 60) - 30,           // -30° to +30° rotation
  };
});

// ─── Timeline ───────────────────────────────────────────────────────────────

const EYEBROW_S    = 0;
const TITLE_S      = 16;
const TUBE_S       = 28;
const TOKEN_FALL_S = 36;
const FILL_S       = 40;
const FILL_E       = 200;
const MAX_FLASH_S  = 200;

export const ATTENTION_SPAN_TEST_INTRO_TOTAL_FRAMES = 270;

// ─── Main ────────────────────────────────────────────────────────────────────

export const AttentionSpanTestIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Pulsing REC dot — blinks every 30 frames
  const blinkP = (frame % 30) < 15 ? 1 : 0.3;

  // Eyebrow + title fades
  const eyebrowP = interpolate(frame, [EYEBROW_S, EYEBROW_S + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleP = interpolate(frame, [TITLE_S, TITLE_S + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Test tube fade-in spring
  const tubeP = spring({
    frame,
    fps,
    delay: TUBE_S,
    config: { damping: 14, stiffness: 130 },
  });

  // Memory liquid level — slow rise from 0 to 100%
  const liquidLevel = interpolate(frame, [FILL_S, FILL_E], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Token counter — 0 → 200,000
  const tokenCount = Math.floor(
    interpolate(frame, [FILL_S, FILL_E], [0, 200000], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const counterText = tokenCount.toLocaleString();

  // MAX CAPACITY flash pulse at the very end
  const flashP = interpolate(
    frame,
    [
      MAX_FLASH_S,
      MAX_FLASH_S + 6,
      MAX_FLASH_S + 14,
      MAX_FLASH_S + 22,
      MAX_FLASH_S + 32,
    ],
    [0, 1, 0, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Subtle screen shake when the tube tops out
  const shakeActive = frame > MAX_FLASH_S && frame < MAX_FLASH_S + 32;
  const shakeX = shakeActive ? Math.sin(frame * 2.0) * 4 : 0;
  const shakeY = shakeActive ? Math.cos(frame * 2.3) * 3 : 0;

  // "MAX CAPACITY" label opacity
  const maxLabelP = interpolate(frame, [MAX_FLASH_S, MAX_FLASH_S + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_OUTER }}>
      {/* ── LEFT HALF: all the content ── */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: LEFT_W,
          height: 1080,
          backgroundColor: BG_INNER,
          backgroundImage: `
            linear-gradient(rgba(0,229,255,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,229,255,0.05) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
          overflow: "hidden",
          transform: `translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        {/* Eyebrow with blinking REC dot */}
        <div
          style={{
            position: "absolute",
            top: 80,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: eyebrowP,
            transform: `translateY(${(1 - eyebrowP) * -10}px)`,
            fontFamily: "Inter, sans-serif",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 18,
              fontSize: 32,
              fontWeight: 900,
              color: ACCENT,
              letterSpacing: 5.5,
              textTransform: "uppercase",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: 18,
                height: 18,
                borderRadius: "50%",
                backgroundColor: REC_RED,
                opacity: blinkP,
                boxShadow: `0 0 18px ${REC_RED}`,
              }}
            />
            REC · Attention Span Test
          </div>
        </div>

        {/* Title */}
        <div
          style={{
            position: "absolute",
            top: 130,
            left: 30,
            right: 30,
            textAlign: "center",
            opacity: titleP,
            transform: `translateY(${(1 - titleP) * 12}px)`,
            fontFamily: "Inter, sans-serif",
          }}
        >
          <div
            style={{
              fontSize: 44,
              fontWeight: 900,
              color: INK,
              letterSpacing: "-1px",
              lineHeight: 1.15,
            }}
          >
            How much can it{" "}
            <span style={{ color: ACCENT }}>hold at once?</span>
          </div>
        </div>

        {/* ── Test tube ── */}
        <div
          style={{
            position: "absolute",
            left: TUBE_LEFT,
            top: TUBE_TOP_Y,
            width: TUBE_W,
            height: TUBE_H,
            borderRadius: "20px 20px 90px 90px",
            border: `4px solid ${ACCENT}`,
            backgroundColor: "rgba(0, 229, 255, 0.04)",
            overflow: "hidden",
            boxShadow: `0 0 60px ${ACCENT}55, inset 0 0 40px rgba(0, 229, 255, 0.18)`,
            opacity: tubeP,
          }}
        >
          {/* Memory liquid fill */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: `${liquidLevel * 100}%`,
              background: `linear-gradient(180deg, ${ACCENT}66, ${ACCENT}cc)`,
              boxShadow: `inset 0 6px 30px ${ACCENT}aa`,
            }}
          >
            {/* Surface highlight */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 6,
                backgroundColor: "#FFFFFF",
                opacity: 0.7,
                filter: "blur(2px)",
              }}
            />
          </div>

          {/* Capacity tick marks (25%, 50%, 75%) */}
          {[25, 50, 75].map((p) => (
            <div
              key={p}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: `${p}%`,
                height: 1,
                borderTop: "1px dashed rgba(0,229,255,0.35)",
              }}
            />
          ))}
        </div>

        {/* ── Falling token chips ── */}
        {TOKENS.map((token, i) => {
          if (frame < TOKEN_FALL_S + token.offset) return null;
          const localFrame = (frame - TOKEN_FALL_S - token.offset) % token.period;
          const t = localFrame / token.period;
          const y = -60 + t * (TUBE_TOP_Y + 50 + 60);
          // Fade out as tokens approach the tube opening
          const fadeStart = TUBE_TOP_Y - 30;
          const fadeEnd = TUBE_TOP_Y + 20;
          const opacity =
            y < fadeStart
              ? 1
              : Math.max(0, 1 - (y - fadeStart) / (fadeEnd - fadeStart));

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: token.x - 28,
                top: y,
                width: 56,
                height: 26,
                borderRadius: 6,
                backgroundColor: token.color,
                color: "#0B1220",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 800,
                fontFamily: "JetBrains Mono, ui-monospace, monospace",
                transform: `rotate(${token.rot}deg)`,
                boxShadow: `0 4px 14px ${token.color}66`,
                opacity,
              }}
            >
              {token.label}
            </div>
          );
        })}

        {/* ── Token counter ── */}
        <div
          style={{
            position: "absolute",
            top: 880,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: "Inter, sans-serif",
          }}
        >
          <div
            style={{
              fontSize: 28,
              fontWeight: 900,
              color: SOFT_INK,
              letterSpacing: 4.5,
              textTransform: "uppercase",
              marginBottom: 10,
            }}
          >
            Tokens Captured
          </div>
          <div
            style={{
              fontSize: 64,
              fontWeight: 900,
              color: ACCENT,
              fontFamily: "JetBrains Mono, ui-monospace, monospace",
              letterSpacing: "-1px",
              textShadow: `0 0 24px ${ACCENT}aa`,
            }}
          >
            {counterText}
          </div>
        </div>

        {/* ── MAX CAPACITY flash overlay ── */}
        {flashP > 0 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: ACCENT,
              opacity: flashP * 0.35,
              mixBlendMode: "screen",
              pointerEvents: "none",
            }}
          />
        )}

        {/* ── MAX CAPACITY badge ── */}
        {maxLabelP > 0 && (
          <div
            style={{
              position: "absolute",
              top: 280,
              left: 0,
              right: 0,
              textAlign: "center",
              opacity: maxLabelP,
              transform: `scale(${0.8 + maxLabelP * 0.2})`,
              transformOrigin: "center center",
              fontFamily: "JetBrains Mono, ui-monospace, monospace",
            }}
          >
            <span
              style={{
                display: "inline-block",
                padding: "8px 22px",
                fontSize: 22,
                fontWeight: 900,
                color: "#FFFFFF",
                backgroundColor: REC_RED,
                letterSpacing: 3,
                textTransform: "uppercase",
                borderRadius: 6,
                boxShadow: `0 0 24px ${REC_RED}cc`,
              }}
            >
              Max Capacity
            </span>
          </div>
        )}
      </div>

      {/* ── RIGHT HALF: deliberately empty (host video lives here) ── */}
    </AbsoluteFill>
  );
};
