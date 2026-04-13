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

// ─── Types ───────────────────────────────────────────────────────────────────

type Tool    = { name: string; sub: string; brand: string; logo: string };
type Cell    = { headline: string; note: string; detail: string; winner: boolean };
type RowData = { num: string; label: string; sub: string; cells: Cell[] };

// ─── Brand data ──────────────────────────────────────────────────────────────

const TOOLS: Tool[] = [
  { name: "ChatGPT", sub: "by OpenAI",    brand: "#10A37F", logo: "logo/chat-gpt.png"     },
  { name: "Claude",  sub: "by Anthropic", brand: "#D97757", logo: "logo/claude.png"        },
  { name: "Gemini",  sub: "by Google",    brand: "#8E7BEF", logo: "logo/google-gemini.png" },
];

// ─── Comparison data ─────────────────────────────────────────────────────────

const ROWS: RowData[] = [
  {
    num: "01", label: "Attention Span",
    sub: "How much can it read and keep in mind at once?",
    cells: [
      {
        headline: "128K tokens",
        note: "~96 pages of text",
        detail: "Available in GPT-4o. Handles long docs, PDFs, and multi-file code — but recall can weaken toward the end of very long inputs.",
        winner: false,
      },
      {
        headline: "200K tokens",
        note: "~150 pages of text",
        detail: "Available across Claude 3 & 3.5 models. Anthropic reports strong recall even at the far end of the context window.",
        winner: false,
      },
      {
        headline: "1M tokens",
        note: "~750 pages — largest window",
        detail: "Gemini 1.5 Pro. Tested on entire codebases, hour-long videos, and full novels in a single prompt. Largest of any major AI as of 2024.",
        winner: true,
      },
    ],
  },
  {
    num: "02", label: "Writing Quality",
    sub: "How much editing does the output actually need?",
    cells: [
      {
        headline: "Polished & verbose",
        note: "Often needs trimming",
        detail: "Excellent for structured reports, essays, and marketing copy. Outputs tend to be detailed but can over-explain simple answers.",
        winner: false,
      },
      {
        headline: "Natural & concise",
        note: "Low editing, reads well",
        detail: "Consistently praised by writers and editors. Outputs fewer filler words, stronger sentence rhythm, and cleaner paragraph flow.",
        winner: true,
      },
      {
        headline: "Clear & direct",
        note: "Can feel generic at times",
        detail: "Good for quick summaries and factual write-ups. Creative tasks can feel templated — less distinctive voice than ChatGPT or Claude.",
        winner: false,
      },
    ],
  },
  {
    num: "03", label: "Coding",
    sub: "Where does each tool win on technical tasks?",
    cells: [
      {
        headline: "Strong all-round",
        note: "Best for debugging & scripting",
        detail: "GPT-4o excels at data analysis, shell scripting, and real-time debugging. Built-in Code Interpreter runs Python in a sandbox.",
        winner: true,
      },
      {
        headline: "Best for logic",
        note: "Complex reasoning & refactors",
        detail: "Claude 3.5 Sonnet ranked #1 on SWE-bench Verified (2024). Strongest at multi-file refactors, architecture review, and tricky edge-case logic.",
        winner: false,
      },
      {
        headline: "Google-native",
        note: "Strong on Workspace & Android",
        detail: "Native integration in Android Studio, BigQuery, and Google Cloud. Best choice for GCP, Firebase, and Workspace automation workflows.",
        winner: false,
      },
    ],
  },
  {
    num: "04", label: "Ecosystem",
    sub: "Which tools connect to what?",
    cells: [
      {
        headline: "1,000+ plugins",
        note: "Broadest third-party support",
        detail: "GPT Store launched Jan 2024. Ships with DALL-E image gen, web browsing, and Code Interpreter as native tools — no plugins needed.",
        winner: true,
      },
      {
        headline: "API-first",
        note: "Claude.ai + Anthropic API",
        detail: "Model Context Protocol (MCP) launched Nov 2024, enabling deep IDE and tool integrations. Claude for Sheets add-on available for Workspace users.",
        winner: false,
      },
      {
        headline: "Google-native",
        note: "Deep Workspace integration",
        detail: "Built into Gmail, Docs, Sheets, and Slides via Gemini for Workspace. Google Search grounding available for real-time factual queries.",
        winner: false,
      },
    ],
  },
  {
    num: "05", label: "Reliability & Honesty",
    sub: "Does it tell you when it doesn't know?",
    cells: [
      {
        headline: "Confident",
        note: "Can hallucinate facts",
        detail: "Delivers answers with high confidence even when uncertain. Hallucination rate improves significantly when web browsing is enabled.",
        winner: false,
      },
      {
        headline: "Flags uncertainty",
        note: "Openly says \"I'm not sure\"",
        detail: "Trained with Constitutional AI to decline guesses and surface uncertainty. Less likely to fabricate citations or invent specific data points.",
        winner: true,
      },
      {
        headline: "Improving",
        note: "Still errors in some responses",
        detail: "Google Search grounding reduces hallucinations when enabled. Without it, factual errors remain in niche topics and multi-step reasoning.",
        winner: false,
      },
    ],
  },
];

// ─── Timeline ────────────────────────────────────────────────────────────────
//
//  Each slide = SLIDE_DURATION frames (5 s).
//  Slides start every SLIDE_STEP frames with a short cross-fade overlap.
//
//  Slide 1: frame  20 → 170
//  Slide 2: frame 158 → 308
//  Slide 3: frame 296 → 446
//  Slide 4: frame 434 → 584
//  Slide 5: frame 572 → 722
//  Hold   : frame 722 → 760
//  Total  : 760 frames ≈ 25 s

const SLIDE_DURATION = 150;  // frames per slide
const SLIDE_STEP     = 138;  // start-to-start gap (150 − 12 crossfade)
const FIRST_SLIDE_AT = 20;

const slideStart = (i: number) => FIRST_SLIDE_AT + i * SLIDE_STEP;

export const AI_COMPARISON_TOTAL_FRAMES = 760;

// ─── DimensionSlide ───────────────────────────────────────────────────────────
//
//  Renders a single row full-screen. Fades in, holds, fades out.
//  Tool logos live inside each cell — no separate header needed.

const DimensionSlide: React.FC<{ row: RowData; startAt: number }> = ({ row, startAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const endAt     = startAt + SLIDE_DURATION;
  const fadeInEnd = startAt + 18;
  const fadeOutStart = endAt - 14;

  // Outside this slide's window → render nothing
  if (frame < startAt || frame > endAt) return null;

  const slideOpacity =
    frame <= fadeInEnd
      ? interpolate(frame, [startAt, fadeInEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(frame, [fadeOutStart, endAt], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Dimension label slides in from the left
  const labelP = interpolate(frame, [startAt + 4, startAt + 26], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Each cell springs in with stagger
  const cellP = row.cells.map((_, i) =>
    spring({ frame, fps, delay: startAt + 20 + i * 18, config: { damping: 14, stiffness: 120 } })
  );

  return (
    <div style={{
      position: "absolute",
      inset: 0,
      opacity: slideOpacity,
      display: "flex",
      flexDirection: "column",
      padding: "52px 80px",
      gap: 36,
    }}>

      {/* ── Top bar: counter + title ── */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        opacity: labelP,
        transform: `translateY(${(1 - labelP) * -12}px)`,
      }}>
        <div>
          <div style={{
            fontSize: 14, fontWeight: 700, color: "#D97757",
            letterSpacing: 3, textTransform: "uppercase", marginBottom: 8,
          }}>
            Honest Comparison — No Hype
          </div>
          <div style={{ fontSize: 48, fontWeight: 800, color: "#1A1A1A", letterSpacing: "-1px", lineHeight: 1.1 }}>
            {row.label}
          </div>
          <div style={{ fontSize: 22, color: "#AAAAAA", marginTop: 10 }}>
            {row.sub}
          </div>
        </div>

        {/* Slide counter */}
        <div style={{ textAlign: "right" }}>
          <span style={{ fontSize: 52, fontWeight: 900, color: "#1A1A1A" }}>{row.num}</span>
          <span style={{ fontSize: 28, fontWeight: 400, color: "#CCCCCC" }}> / 05</span>
        </div>
      </div>

      {/* ── Cells row ── */}
      <div style={{ flex: 1, display: "flex", gap: 28 }}>
        {row.cells.map((cell, i) => (
          <div key={i} style={{
            flex: 1,
            backgroundColor: cell.winner ? `${TOOLS[i].brand}0F` : "#FFFFFF",
            borderRadius: 20,
            borderTop: `5px solid ${cell.winner ? TOOLS[i].brand : "rgba(0,0,0,0.08)"}`,
            padding: "36px 40px",
            boxShadow: cell.winner
              ? `0 8px 40px ${TOOLS[i].brand}25, 0 0 0 1.5px ${TOOLS[i].brand}35`
              : "0 4px 24px rgba(0,0,0,0.07), 0 0 0 1px rgba(0,0,0,0.05)",
            display: "flex",
            flexDirection: "column",
            gap: 0,
            opacity: cellP[i],
            transform: `translateY(${(1 - cellP[i]) * 24}px) scale(${0.96 + cellP[i] * 0.04})`,
            position: "relative",
          }}>

            {/* BEST badge */}
            {cell.winner && (
              <div style={{
                position: "absolute", top: 20, right: 20,
                fontSize: 13, fontWeight: 800,
                color: TOOLS[i].brand,
                backgroundColor: `${TOOLS[i].brand}20`,
                padding: "5px 12px", borderRadius: 8,
                letterSpacing: 2, textTransform: "uppercase",
              }}>
                BEST
              </div>
            )}

            {/* Tool identity */}
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 32 }}>
              <Img
                src={staticFile(TOOLS[i].logo)}
                style={{ width: 72, height: 72, objectFit: "contain" }}
              />
              <div>
                <div style={{ fontSize: 32, fontWeight: 700, color: "#1A1A1A" }}>{TOOLS[i].name}</div>
                <div style={{ fontSize: 18, color: "#BBBBBB" }}>{TOOLS[i].sub}</div>
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: 1, backgroundColor: "rgba(0,0,0,0.07)", marginBottom: 32 }} />

            {/* Comparison data */}
            <div style={{ fontSize: 48, fontWeight: 800, color: "#1A1A1A", lineHeight: 1.2, marginBottom: 18 }}>
              {cell.headline}
            </div>
            <div style={{ fontSize: 30, color: "#888888", lineHeight: 1.55, marginBottom: 18 }}>
              {cell.note}
            </div>
            <div style={{ fontSize: 30, color: "#BBBBBB", lineHeight: 1.65, borderTop: "1px solid rgba(0,0,0,0.06)", paddingTop: 16 }}>
              {cell.detail}
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};

// ─── Main composition ─────────────────────────────────────────────────────────

export const AIComparisonTable: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#F5F7FA", fontFamily: "Inter, sans-serif" }}>

      {/* ── Sound effects ── */}

      {ROWS.map((_, i) => {
        const at = slideStart(i);
        return (
          <React.Fragment key={i}>
            {/* Each cell pops in */}
            {TOOLS.map((__, ci) => (
              <Sequence key={ci} from={at + 20 + ci * 18} durationInFrames={20}>
                <Audio src={staticFile("sfx/card-pop.wav")} volume={0.42} />
              </Sequence>
            ))}
          </React.Fragment>
        );
      })}

      {/* Final impact after last slide settles */}
      <Sequence from={slideStart(4) + 55} durationInFrames={35}>
        <Audio src={staticFile("sfx/question-impact.wav")} volume={0.32} />
      </Sequence>

      {/* ── Slides — each renders only within its own time window ── */}
      {ROWS.map((row, i) => (
        <DimensionSlide key={i} row={row} startAt={slideStart(i)} />
      ))}

    </AbsoluteFill>
  );
};
