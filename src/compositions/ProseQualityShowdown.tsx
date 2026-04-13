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

// ─── Brand & layout constants ────────────────────────────────────────────────

const DARK = "#1A1A1A";
const MUTED = "#888888";
const SOFT  = "#AAAAAA";

const COL_W   = 520;
const COL_GAP = 40;
const COL_TOP = 200;
const TOTAL_W = COL_W * 3 + COL_GAP * 2; // 1640
const COL_LEFT_MARGIN = (1920 - TOTAL_W) / 2; // 140

// Column x positions (left edge)
const COL_X = [
  COL_LEFT_MARGIN,                                  // Claude   — 140
  COL_LEFT_MARGIN + (COL_W + COL_GAP),              // Gemini   — 700
  COL_LEFT_MARGIN + (COL_W + COL_GAP) * 2,          // ChatGPT  — 1260
];

// ─── Tool data ───────────────────────────────────────────────────────────────

type Tool = {
  name: string;
  sub: string;
  brand: string;
  logo: string;
  verdict: string;
  merits: string[];
  polish: number;        // 1–5 — higher = needs less editing
  polishLabel: string;
  topPick?: boolean;
};

const TOOLS: Tool[] = [
  {
    name: "Claude",
    sub: "by Anthropic",
    brand: "#D97757",
    logo: "logo/claude.png",
    verdict: "Best for writing",
    merits: [
      "Best prose quality",
      "Nuanced & natural tone",
      "Strong paragraph flow",
      "No tell-tale AI phrasing",
      "Minimal editing required",
    ],
    polish: 5,
    polishLabel: "Ship-ready",
    topPick: true,
  },
  {
    name: "Gemini",
    sub: "by Google",
    brand: "#8E7BEF",
    logo: "logo/google-gemini.png",
    verdict: "Decent all-rounder",
    merits: [
      "Clear & direct output",
      "Reliable factual recall",
      "Clean formatting",
      "Good for first drafts",
      "Some editing required",
    ],
    polish: 3,
    polishLabel: "Needs polish",
  },
  {
    name: "ChatGPT",
    sub: "by OpenAI",
    brand: "#10A37F",
    logo: "logo/chat-gpt.png",
    verdict: "Solid but stylized",
    merits: [
      "Solid all-purpose output",
      "Wide general knowledge",
      "Verbose & eager tone",
      "Repetitive bullet phrasing",
      "‘Certainly!’ AI tells",
    ],
    polish: 2,
    polishLabel: "Heavy editing",
  },
];

// ─── Timeline ────────────────────────────────────────────────────────────────

const HEADER_S = 0;
const COL_BASE = 28;          // first column springs in
const COL_STAGGER = 22;       // each subsequent column delay
const LOGO_OFFSET = 14;       // logo pop relative to column
const VERDICT_OFFSET = 24;
const MERIT_BASE = 36;        // first merit relative to column start
const MERIT_GAP = 9;
const POLISH_OFFSET = 92;     // polish gauge relative to column start
const TOP_PICK_AT = 220;      // ribbon for Claude after all columns settle

export const PROSE_QUALITY_TOTAL_FRAMES = 360;

// ─── Check icon ──────────────────────────────────────────────────────────────

const CheckIcon: React.FC<{ color: string; size?: number }> = ({ color, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="11" fill={`${color}1A`} stroke={color} strokeWidth="1.5" />
    <path
      d="M7 12.5 L10.5 16 L17 8.5"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);

// ─── Polish gauge — 5 dots ───────────────────────────────────────────────────

const PolishGauge: React.FC<{
  filled: number;
  brand: string;
  startFrame: number;
}> = ({ filled, brand, startFrame }) => {
  const frame = useCurrentFrame();
  const dots = Array.from({ length: 5 }, (_, i) =>
    interpolate(frame, [startFrame + i * 8, startFrame + i * 8 + 14], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  return (
    <div style={{ display: "flex", gap: 9, marginTop: 14 }}>
      {dots.map((p, i) => {
        const isOn = i < filled;
        return (
          <div
            key={i}
            style={{
              width: 26,
              height: 12,
              borderRadius: 6,
              backgroundColor: isOn ? brand : `${brand}1F`,
              border: `1.5px solid ${isOn ? brand : `${brand}44`}`,
              opacity: p,
              transform: `scaleX(${0.4 + p * 0.6})`,
              transformOrigin: "left center",
            }}
          />
        );
      })}
    </div>
  );
};

// ─── Merit row ───────────────────────────────────────────────────────────────

const MeritRow: React.FC<{
  text: string;
  brand: string;
  startFrame: number;
}> = ({ text, brand, startFrame }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        opacity: p,
        transform: `translateX(${(1 - p) * -10}px)`,
      }}
    >
      <CheckIcon color={brand} size={30} />
      <span style={{ fontSize: 27, color: DARK, fontWeight: 600 }}>{text}</span>
    </div>
  );
};

// ─── Single column card ──────────────────────────────────────────────────────

const ToolColumn: React.FC<{
  tool: Tool;
  x: number;
  startFrame: number;
}> = ({ tool, x, startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardP = spring({
    frame,
    fps,
    delay: startFrame,
    config: { damping: 14, stiffness: 130 },
  });

  const logoP = spring({
    frame,
    fps,
    delay: startFrame + LOGO_OFFSET,
    config: { damping: 13, stiffness: 160 },
  });

  const verdictP = interpolate(
    frame,
    [startFrame + VERDICT_OFFSET, startFrame + VERDICT_OFFSET + 18],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const polishLabelP = interpolate(
    frame,
    [startFrame + POLISH_OFFSET, startFrame + POLISH_OFFSET + 18],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Top-pick ribbon (only Claude)
  const ribbonP = spring({
    frame,
    fps,
    delay: TOP_PICK_AT,
    config: { damping: 12, stiffness: 170 },
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: COL_TOP,
        width: COL_W,
        opacity: cardP,
        transform: `translateY(${(1 - cardP) * 30}px) scale(${0.94 + cardP * 0.06})`,
      }}
    >
      {/* Top-pick ribbon — Claude only */}
      {tool.topPick && (
        <div
          style={{
            position: "absolute",
            top: -28,
            left: "50%",
            transform: `translateX(-50%) scale(${ribbonP})`,
            opacity: ribbonP,
            backgroundColor: tool.brand,
            color: "#FFFFFF",
            fontSize: 20,
            fontWeight: 900,
            letterSpacing: 2.4,
            textTransform: "uppercase",
            padding: "12px 30px",
            borderRadius: 999,
            boxShadow: `0 10px 28px ${tool.brand}66`,
            zIndex: 5,
            whiteSpace: "nowrap",
          }}
        >
          ★ Top Pick for Prose
        </div>
      )}

      {/* Card body */}
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 22,
          borderTop: `${tool.topPick ? 8 : 5}px solid ${tool.brand}`,
          padding: "44px 38px 56px",
          boxShadow: tool.topPick
            ? `0 18px 60px ${tool.brand}33, 0 0 0 1px ${tool.brand}22`
            : "0 10px 36px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04)",
          minHeight: 900,
          position: "relative",
        }}
      >
        {/* Logo circle */}
        <div
          style={{
            width: 110,
            height: 110,
            borderRadius: "50%",
            backgroundColor: "#FFFFFF",
            border: `4px solid ${tool.brand}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto",
            boxShadow: `0 6px 24px ${tool.brand}33`,
            opacity: logoP,
            transform: `scale(${logoP})`,
          }}
        >
          <Img
            src={staticFile(tool.logo)}
            style={{ width: 58, height: 58, objectFit: "contain" }}
          />
        </div>

        {/* Tool name + sub */}
        <div
          style={{
            textAlign: "center",
            marginTop: 16,
            opacity: logoP,
            transform: `translateY(${(1 - logoP) * 8}px)`,
          }}
        >
          <div style={{ fontSize: 30, fontWeight: 800, color: DARK, letterSpacing: "-0.5px" }}>
            {tool.name}
          </div>
          <div style={{ fontSize: 14, color: SOFT, marginTop: 2 }}>{tool.sub}</div>
        </div>

        {/* Verdict eyebrow */}
        <div
          style={{
            textAlign: "center",
            marginTop: 18,
            opacity: verdictP,
            transform: `translateY(${(1 - verdictP) * 6}px)`,
          }}
        >
          <span
            style={{
              display: "inline-block",
              backgroundColor: `${tool.brand}15`,
              color: tool.brand,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: 2.4,
              textTransform: "uppercase",
              padding: "10px 22px",
              borderRadius: 999,
              border: `2px solid ${tool.brand}44`,
            }}
          >
            {tool.verdict}
          </span>
        </div>

        {/* Divider */}
        <div
          style={{
            height: 1,
            backgroundColor: "#EEEEEE",
            margin: "24px 0 22px",
            opacity: verdictP,
          }}
        />

        {/* Merits list */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {tool.merits.map((m, i) => (
            <MeritRow
              key={i}
              text={m}
              brand={tool.brand}
              startFrame={startFrame + MERIT_BASE + i * MERIT_GAP}
            />
          ))}
        </div>

        {/* Polish gauge */}
        <div
          style={{
            position: "absolute",
            bottom: 44,
            left: 38,
            right: 38,
          }}
        >
          <div
            style={{
              opacity: polishLabelP,
              transform: `translateY(${(1 - polishLabelP) * 6}px)`,
            }}
          >
            <div
              style={{
                fontSize: 15,
                fontWeight: 800,
                color: MUTED,
                letterSpacing: 2.2,
                textTransform: "uppercase",
              }}
            >
              Editing required
            </div>
            <PolishGauge
              filled={tool.polish}
              brand={tool.brand}
              startFrame={startFrame + POLISH_OFFSET + 6}
            />
            <div
              style={{
                display: "inline-block",
                marginTop: 12,
                fontSize: 26,
                fontWeight: 900,
                color: "#FFFFFF",
                backgroundColor: tool.brand,
                padding: "8px 18px",
                borderRadius: 10,
                letterSpacing: "-0.3px",
                boxShadow: `0 6px 20px ${tool.brand}55`,
              }}
            >
              {tool.polishLabel}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main composition ────────────────────────────────────────────────────────

export const ProseQualityShowdown: React.FC = () => {
  const frame = useCurrentFrame();

  // Header fade-in
  const headerP = interpolate(frame, [HEADER_S, HEADER_S + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#F5F7FA", fontFamily: "Inter, sans-serif" }}>

      {/* ── Sound effects: column pops ── */}
      {TOOLS.map((_, i) => (
        <Sequence
          key={`sfx-${i}`}
          from={COL_BASE + i * COL_STAGGER}
          durationInFrames={20}
        >
          <Audio src={staticFile("sfx/card-pop.wav")} volume={0.4} />
        </Sequence>
      ))}
      {/* Top-pick ribbon SFX */}
      <Sequence from={TOP_PICK_AT} durationInFrames={20}>
        <Audio src={staticFile("sfx/card-pop.wav")} volume={0.45} />
      </Sequence>

      {/* ── Header ── */}
      <div
        style={{
          position: "absolute",
          top: 44,
          left: 80,
          right: 80,
          textAlign: "center",
          opacity: headerP,
          transform: `translateY(${(1 - headerP) * -14}px)`,
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 800,
            color: "#D97757",
            letterSpacing: 3,
            textTransform: "uppercase",
            marginBottom: 8,
          }}
        >
          Writing Quality — Side by Side
        </div>
        <div
          style={{
            fontSize: 44,
            fontWeight: 800,
            color: DARK,
            letterSpacing: "-0.5px",
          }}
        >
          Who actually writes the{" "}
          <span style={{ color: "#D97757" }}>best prose?</span>
        </div>
      </div>

      {/* ── Three columns ── */}
      {TOOLS.map((tool, i) => (
        <ToolColumn
          key={tool.name}
          tool={tool}
          x={COL_X[i]}
          startFrame={COL_BASE + i * COL_STAGGER}
        />
      ))}

    </AbsoluteFill>
  );
};
