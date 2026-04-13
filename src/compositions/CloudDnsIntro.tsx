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
  FEATURES,
  PAIN_POINTS,
  S1_COMPUTER_IN,
  S1_HOLD_END,
  S1_HUMAN_IN,
  S1_QUESTION,
  S1_TITLE_IN,
  S2_BOOK_IN,
  S2_HOLD_END,
  S2_QUERY_START,
  S2_RESULT,
  S2_START,
  S2_TITLE_IN,
  S2_TRANSLATE,
  S3_HOLD_END,
  S3_PAIN_IN,
  S3_PAIN_STAGGER,
  S3_SOLUTION_IN,
  S3_START,
  S3_TITLE_IN,
  S4_FEAT_STAGGER,
  S4_FEAT_START,
  S4_FLOW_IN,
  S4_HOLD_END,
  S4_ICON_IN,
  S4_START,
  S4_TITLE_IN,
  S5_CARDS_IN,
  S5_HOLD_END,
  S5_NOTE_IN,
  S5_START,
  S5_TITLE_IN,
  TOTAL_FRAMES,
} from "../data/cloudDnsIntro";

const fontFamily = "Inter, system-ui, -apple-system, sans-serif";

// Light theme (GCP)
const BG = "#F0F4F8";
const TEXT = "#1E293B";
const SUBTEXT = "#475569";
const WHITE = "#FFFFFF";
const ACCENT = "#FF42A1";
const DNS_BLUE = "#4285F4";
const DNS_GREEN = "#34A853";
const DNS_RED = "#EA4335";
const FAIL_RED = "#EF4444";
const SUCCESS_GREEN = "#10B981";

export const CLOUD_DNS_INTRO_TOTAL_FRAMES = TOTAL_FRAMES;

// ═══════════════════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════════════════

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const PulseRing: React.FC<{ cx: number; cy: number; r: number; color: string; intensity: number }> = ({
  cx, cy, r, color, intensity,
}) => {
  const frame = useCurrentFrame();
  const pulse = Math.sin(frame * 0.15) * 0.3 + 0.7;
  return <circle cx={cx} cy={cy} r={r + pulse * 10} fill="none" stroke={color} strokeWidth={3} opacity={intensity * pulse * 0.5} />;
};

// Typing effect — reveals characters one by one
const useTyping = (text: string, startFrame: number, charsPerFrame: number = 0.5) => {
  const frame = useCurrentFrame();
  const elapsed = Math.max(0, frame - startFrame);
  const chars = Math.min(text.length, Math.floor(elapsed * charsPerFrame));
  return text.slice(0, chars);
};

// ═══════════════════════════════════════════════════════════════════════
// Scene 1 — The Problem: Names vs Numbers
// ═══════════════════════════════════════════════════════════════════════

const Scene1_Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneOp = interpolate(frame, [S1_HOLD_END - 25, S1_HOLD_END], [1, 0], clamp);
  const titleA = spring({ frame: frame - S1_TITLE_IN, fps, config: { damping: 14, stiffness: 120 } });
  const humanA = spring({ frame: frame - S1_HUMAN_IN, fps, config: { damping: 12, stiffness: 100 } });
  const compA = spring({ frame: frame - S1_COMPUTER_IN, fps, config: { damping: 12, stiffness: 100 } });
  const questionA = spring({ frame: frame - S1_QUESTION, fps, config: { damping: 10, stiffness: 80 } });

  const midX = CANVAS_W / 2;

  return (
    <g opacity={sceneOp}>
      {/* Title */}
      <g transform={`translate(${midX} 120) scale(${titleA})`} style={{ opacity: titleA }}>
        <text textAnchor="middle" fontSize={58} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>
          The Problem
        </text>
        <text y={46} textAnchor="middle" fontSize={26} fontWeight={500} fill={SUBTEXT} fontFamily={fontFamily}>
          Humans think in names. Computers think in numbers.
        </text>
      </g>

      {/* Human side */}
      <g transform={`translate(420 480) scale(${humanA})`} style={{ opacity: humanA, transformOrigin: "420px 480px" }}>
        <circle r={120} fill={WHITE} stroke={DNS_BLUE} strokeWidth={3} strokeDasharray="8 6" />
        <text textAnchor="middle" y={-20} fontSize={64}>🧑</text>
        <text textAnchor="middle" y={30} fontSize={28} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>Human</text>
        {/* Domain bubbles */}
        <rect x={-180} y={140} width={360} height={56} rx={28} fill={DNS_BLUE} />
        <text x={0} y={175} textAnchor="middle" fontSize={24} fontWeight={700} fill={WHITE} fontFamily={fontFamily}>
          www.google.com
        </text>
        <rect x={-150} y={210} width={300} height={56} rx={28} fill="#7C3AED" />
        <text x={0} y={245} textAnchor="middle" fontSize={24} fontWeight={700} fill={WHITE} fontFamily={fontFamily}>
          mail.example.io
        </text>
        <rect x={-130} y={280} width={260} height={56} rx={28} fill="#EC4899" />
        <text x={0} y={315} textAnchor="middle" fontSize={24} fontWeight={700} fill={WHITE} fontFamily={fontFamily}>
          api.myapp.dev
        </text>
      </g>

      {/* Computer side */}
      <g transform={`translate(1500 480) scale(${compA})`} style={{ opacity: compA, transformOrigin: "1500px 480px" }}>
        <circle r={120} fill={WHITE} stroke={DNS_GREEN} strokeWidth={3} strokeDasharray="8 6" />
        <text textAnchor="middle" y={-20} fontSize={64}>🖥️</text>
        <text textAnchor="middle" y={30} fontSize={28} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>Computer</text>
        {/* IP bubbles */}
        <rect x={-160} y={140} width={320} height={56} rx={28} fill={DNS_GREEN} />
        <text x={0} y={175} textAnchor="middle" fontSize={24} fontWeight={700} fill={WHITE} fontFamily={fontFamily}>
          74.125.29.101
        </text>
        <rect x={-160} y={210} width={320} height={56} rx={28} fill="#0EA5E9" />
        <text x={0} y={245} textAnchor="middle" fontSize={24} fontWeight={700} fill={WHITE} fontFamily={fontFamily}>
          93.184.216.34
        </text>
        <rect x={-160} y={280} width={320} height={56} rx={28} fill="#F59E0B" />
        <text x={0} y={315} textAnchor="middle" fontSize={24} fontWeight={700} fill={WHITE} fontFamily={fontFamily}>
          172.67.182.31
        </text>
      </g>

      {/* Question in the middle */}
      <g transform={`translate(${midX} 500) scale(${questionA})`} style={{ opacity: questionA, transformOrigin: `${midX}px 500px` }}>
        <circle r={70} fill={DNS_RED} opacity={0.1} />
        <text textAnchor="middle" y={-10} fontSize={72} fontFamily={fontFamily}>🤔</text>
        <text textAnchor="middle" y={40} fontSize={28} fontWeight={800} fill={DNS_RED} fontFamily={fontFamily}>
          How do they connect?
        </text>
        {/* Dashed lines to both sides */}
        <line x1={-70} y1={0} x2={-500} y2={0} stroke={SUBTEXT} strokeWidth={2} strokeDasharray="8 8" opacity={0.5} />
        <line x1={70} y1={0} x2={500} y2={0} stroke={SUBTEXT} strokeWidth={2} strokeDasharray="8 8" opacity={0.5} />
      </g>
    </g>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Scene 2 — What is DNS: The Phone Book
// ═══════════════════════════════════════════════════════════════════════

const Scene2_WhatIsDns: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneOp = interpolate(frame, [S2_START - 10, S2_START + 20, S2_HOLD_END - 25, S2_HOLD_END], [0, 1, 1, 0], clamp);
  const titleA = spring({ frame: frame - S2_TITLE_IN, fps, config: { damping: 14, stiffness: 120 } });
  const bookA = spring({ frame: frame - S2_BOOK_IN, fps, config: { damping: 12, stiffness: 100 } });

  const midX = CANVAS_W / 2;

  // Typing the domain
  const typedDomain = useTyping("www.google.com", S2_QUERY_START, 0.6);
  const cursorBlink = Math.sin(frame * 0.3) > 0;

  // Translation arrow
  const arrowA = spring({ frame: frame - S2_TRANSLATE, fps, config: { damping: 12, stiffness: 100 } });

  // Result IP
  const resultA = spring({ frame: frame - S2_RESULT, fps, config: { damping: 10, stiffness: 80 } });

  return (
    <g opacity={sceneOp}>
      {/* Title */}
      <g transform={`translate(${midX} 110) scale(${titleA})`} style={{ opacity: titleA }}>
        <text textAnchor="middle" fontSize={58} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>
          DNS = The Internet's Phone Book
        </text>
        <text y={46} textAnchor="middle" fontSize={26} fontWeight={500} fill={SUBTEXT} fontFamily={fontFamily}>
          Domain Name System translates human-friendly names into IP addresses
        </text>
      </g>

      {/* Big phone book visual */}
      <g transform={`translate(${midX} 420) scale(${bookA})`} style={{ opacity: bookA, transformOrigin: `${midX}px 420px` }}>
        {/* Book shape */}
        <rect x={-360} y={-170} width={720} height={360} rx={16} fill={WHITE} stroke={DNS_BLUE} strokeWidth={3} />
        <rect x={-360} y={-170} width={30} height={360} rx={4} fill={DNS_BLUE} />
        {/* Book title */}
        <text x={0} y={-124} textAnchor="middle" fontSize={32} fontWeight={800} fill={DNS_BLUE} fontFamily={fontFamily}>
          📖 DNS Records
        </text>
        {/* Table rows */}
        {[
          { domain: "www.google.com", ip: "74.125.29.101", type: "A" },
          { domain: "mail.example.io", ip: "93.184.216.34", type: "A" },
          { domain: "api.myapp.dev", ip: "172.67.182.31", type: "A" },
        ].map((row, i) => {
          const y = -56 + i * 72;
          return (
            <g key={i}>
              <line x1={-310} y1={y + 36} x2={330} y2={y + 36} stroke="#E2E8F0" strokeWidth={1} />
              <text x={-290} y={y + 22} fontSize={24} fontWeight={600} fill={TEXT} fontFamily={fontFamily}>{row.domain}</text>
              <text x={80} y={y + 22} fontSize={22} fontWeight={600} fill={DNS_BLUE} fontFamily={fontFamily}>→</text>
              <text x={120} y={y + 22} fontSize={24} fontWeight={700} fill={DNS_GREEN} fontFamily={fontFamily}>{row.ip}</text>
              <rect x={290} y={y + 4} width={42} height={30} rx={8} fill={DNS_BLUE} opacity={0.15} />
              <text x={311} y={y + 24} textAnchor="middle" fontSize={18} fontWeight={700} fill={DNS_BLUE} fontFamily={fontFamily}>{row.type}</text>
            </g>
          );
        })}
      </g>

      {/* Live query demo below the book */}
      <g transform={`translate(${midX} 790)`}>
        {/* Input box */}
        <rect x={-480} y={-40} width={400} height={76} rx={14} fill={WHITE} stroke={DNS_BLUE} strokeWidth={2.5} />
        <text x={-456} y={-8} fontSize={16} fontWeight={700} fill={SUBTEXT} fontFamily={fontFamily}>QUERY</text>
        <text x={-456} y={26} fontSize={28} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>
          {typedDomain}{frame >= S2_QUERY_START && cursorBlink ? "|" : ""}
        </text>

        {/* Arrow */}
        <g style={{ opacity: arrowA }}>
          <line x1={-60} y1={0} x2={60} y2={0} stroke={ACCENT} strokeWidth={4.5} />
          <polygon points="60,-10 82,0 60,10" fill={ACCENT} />
          <text x={0} y={-18} textAnchor="middle" fontSize={22} fontWeight={700} fill={ACCENT} fontFamily={fontFamily}>DNS resolves</text>
        </g>

        {/* Result box */}
        <g transform={`scale(${resultA})`} style={{ opacity: resultA }}>
          <rect x={100} y={-40} width={400} height={76} rx={14} fill={DNS_GREEN} />
          <text x={124} y={-8} fontSize={16} fontWeight={700} fill="rgba(255,255,255,0.8)" fontFamily={fontFamily}>ANSWER</text>
          <text x={124} y={26} fontSize={28} fontWeight={800} fill={WHITE} fontFamily={fontFamily}>
            74.125.29.101
          </text>
        </g>
      </g>
    </g>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Scene 3 — Why Cloud DNS: Pain Points vs Solution
// ═══════════════════════════════════════════════════════════════════════

const Scene3_WhyCloudDns: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneOp = interpolate(frame, [S3_START - 10, S3_START + 20, S3_HOLD_END - 25, S3_HOLD_END], [0, 1, 1, 0], clamp);
  const titleA = spring({ frame: frame - S3_TITLE_IN, fps, config: { damping: 14, stiffness: 120 } });

  const midX = CANVAS_W / 2;

  // Solution swipe-in
  const solutionA = spring({ frame: frame - S3_SOLUTION_IN, fps, config: { damping: 14, stiffness: 100 } });
  // Pain points fade when solution appears
  const painFade = interpolate(frame, [S3_SOLUTION_IN, S3_SOLUTION_IN + 30], [1, 0.25], clamp);

  return (
    <g opacity={sceneOp}>
      {/* Title */}
      <g transform={`translate(${midX} 110) scale(${titleA})`} style={{ opacity: titleA }}>
        <text textAnchor="middle" fontSize={58} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>
          Why Not Self-Managed DNS?
        </text>
        <text y={46} textAnchor="middle" fontSize={26} fontWeight={500} fill={SUBTEXT} fontFamily={fontFamily}>
          Running your own DNS comes with serious operational challenges
        </text>
      </g>

      {/* Pain points — left column */}
      <g style={{ opacity: painFade }}>
        {PAIN_POINTS.map((p, i) => {
          const pA = spring({ frame: frame - S3_PAIN_IN - i * S3_PAIN_STAGGER, fps, config: { damping: 12, stiffness: 100 } });
          const y = 230 + i * 100;
          return (
            <g key={i} transform={`translate(${midX - 120} ${y}) scale(${pA})`} style={{ opacity: pA, transformOrigin: `${midX - 120}px ${y}px` }}>
              <rect x={-520} y={-38} width={1040} height={76} rx={14} fill={WHITE} stroke={FAIL_RED} strokeWidth={2} opacity={0.9} />
              <text x={-488} y={10} fontSize={40}>{p.emoji}</text>
              <text x={-434} y={8} fontSize={22} fontWeight={600} fill={TEXT} fontFamily={fontFamily}>{p.text}</text>
            </g>
          );
        })}
      </g>

      {/* Solution card — slides from right */}
      <g
        transform={`translate(${midX + 200 * (1 - solutionA)} ${540}) scale(${solutionA})`}
        style={{ opacity: solutionA, transformOrigin: `${midX}px 540px` }}
      >
        <rect x={-340} y={-180} width={680} height={360} rx={20} fill={WHITE} stroke={DNS_GREEN} strokeWidth={3} />
        {/* Cloud DNS icon */}
        <image href={staticFile("icons/gcp/cloud_dns.svg")} x={-50} y={-160} width={100} height={100} />
        <text textAnchor="middle" y={-30} fontSize={40} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>
          Google Cloud DNS
        </text>
        <text textAnchor="middle" y={14} fontSize={24} fontWeight={500} fill={SUBTEXT} fontFamily={fontFamily}>
          Managed · Scalable · Reliable · Global
        </text>
        {/* Check marks */}
        {[
          "Runs on Google's own infrastructure",
          "100% uptime SLA — zero maintenance",
          "Global anycast — low latency everywhere",
          "Programmable via API, CLI, or Console",
        ].map((txt, i) => (
          <g key={i}>
            <text x={-290} y={66 + i * 42} fontSize={28} fill={DNS_GREEN}>✓</text>
            <text x={-252} y={66 + i * 42} fontSize={22} fontWeight={600} fill={TEXT} fontFamily={fontFamily}>{txt}</text>
          </g>
        ))}
      </g>
    </g>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Scene 4 — Google Cloud DNS Features + Mini Flow
// ═══════════════════════════════════════════════════════════════════════

const Scene4_Features: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneOp = interpolate(frame, [S4_START - 10, S4_START + 20, S4_HOLD_END - 25, S4_HOLD_END], [0, 1, 1, 0], clamp);
  const titleA = spring({ frame: frame - S4_TITLE_IN, fps, config: { damping: 14, stiffness: 120 } });
  const iconA = spring({ frame: frame - S4_ICON_IN, fps, config: { damping: 10, stiffness: 80 } });

  const midX = CANVAS_W / 2;

  // Flow animation
  const flowA = spring({ frame: frame - S4_FLOW_IN, fps, config: { damping: 14, stiffness: 100 } });
  const flowProgress = interpolate(frame, [S4_FLOW_IN + 20, S4_FLOW_IN + 80], [0, 1], clamp);

  return (
    <g opacity={sceneOp}>
      {/* Title */}
      <g transform={`translate(${midX} 90) scale(${titleA})`} style={{ opacity: titleA }}>
        <text textAnchor="middle" fontSize={50} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>
          Google Cloud DNS — Key Features
        </text>
        <text y={40} textAnchor="middle" fontSize={22} fontWeight={500} fill={SUBTEXT} fontFamily={fontFamily}>
          Scalable, reliable, managed authoritative DNS on Google's infrastructure
        </text>
      </g>

      {/* Big Cloud DNS icon — center top */}
      <g transform={`translate(${midX} 230) scale(${iconA})`} style={{ opacity: iconA, transformOrigin: `${midX}px 230px` }}>
        <image href={staticFile("icons/gcp/cloud_dns.svg")} x={-48} y={-48} width={96} height={96} />
        {iconA > 0.5 && <PulseRing cx={0} cy={0} r={60} color={DNS_BLUE} intensity={iconA} />}
      </g>

      {/* Feature cards — 2 columns × 3 rows */}
      {FEATURES.map((f, i) => {
        const fA = spring({ frame: frame - S4_FEAT_START - i * S4_FEAT_STAGGER, fps, config: { damping: 12, stiffness: 100 } });
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = midX + (col === 0 ? -380 : 80);
        const y = 380 + row * 112;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${fA})`} style={{ opacity: fA, transformOrigin: `${x}px ${y}px` }}>
            <rect x={0} y={-44} width={600} height={88} rx={14} fill={WHITE} stroke={f.color} strokeWidth={2.5} />
            <text x={24} y={8} fontSize={40}>{f.emoji}</text>
            <text x={76} y={-4} fontSize={28} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>{f.title}</text>
            <text x={76} y={28} fontSize={20} fontWeight={500} fill={SUBTEXT} fontFamily={fontFamily}>{f.desc}</text>
          </g>
        );
      })}

      {/* Flow: User → Cloud DNS → IP → Server — large & prominent */}
      <g style={{ opacity: flowA }} transform={`translate(0 810)`}>
        {/* Flow container */}
        <rect x={midX - 820} y={-80} width={1640} height={160} rx={20} fill={WHITE} stroke="#CBD5E1" strokeWidth={2.5} />

        {/* ── Step 1: User ── */}
        <text x={midX - 740} y={10} fontSize={56}>🧑</text>
        <text x={midX - 674} y={-6} fontSize={24} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>User types</text>
        <text x={midX - 674} y={30} fontSize={22} fontWeight={700} fill={DNS_BLUE} fontFamily={fontFamily}>www.myapp.com</text>

        {/* ── Arrow 1 ── */}
        <line x1={midX - 490} y1={6} x2={midX - 360} y2={6} stroke={ACCENT} strokeWidth={4.5} strokeDasharray={150} strokeDashoffset={150 * (1 - flowProgress)} />
        <polygon points={`${midX - 360},-6 ${midX - 340},6 ${midX - 360},18`} fill={ACCENT} opacity={flowProgress} />

        {/* ── Step 2: Cloud DNS ── */}
        <image href={staticFile("icons/gcp/cloud_dns.svg")} x={midX - 330} y={-36} width={72} height={72} />
        <text x={midX - 246} y={-6} fontSize={24} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>Cloud DNS</text>
        <text x={midX - 246} y={26} fontSize={20} fontWeight={600} fill={SUBTEXT} fontFamily={fontFamily}>resolves query</text>

        {/* ── Arrow 2 ── */}
        <line x1={midX - 80} y1={6} x2={midX + 70} y2={6} stroke={ACCENT} strokeWidth={4.5} strokeDasharray={170} strokeDashoffset={170 * (1 - flowProgress)} />
        <polygon points={`${midX + 70},-6 ${midX + 90},6 ${midX + 70},18`} fill={ACCENT} opacity={flowProgress} />

        {/* ── Step 3: IP returned ── */}
        <text x={midX + 110} y={-6} fontSize={26} fontWeight={800} fill={DNS_GREEN} fontFamily={fontFamily}>34.107.1.42</text>
        <text x={midX + 110} y={28} fontSize={20} fontWeight={600} fill={SUBTEXT} fontFamily={fontFamily}>IP returned</text>

        {/* ── Arrow 3 ── */}
        <line x1={midX + 360} y1={6} x2={midX + 510} y2={6} stroke={ACCENT} strokeWidth={4.5} strokeDasharray={170} strokeDashoffset={170 * (1 - flowProgress)} />
        <polygon points={`${midX + 510},-6 ${midX + 530},6 ${midX + 510},18`} fill={ACCENT} opacity={flowProgress} />

        {/* ── Step 4: Your App ── */}
        <text x={midX + 550} y={10} fontSize={56}>🖥️</text>
        <text x={midX + 620} y={-6} fontSize={24} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>Your App</text>
        <text x={midX + 620} y={28} fontSize={22} fontWeight={700} fill={SUCCESS_GREEN} fontFamily={fontFamily}>connected!</text>
      </g>
    </g>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Scene 5 — Pricing at a Glance
// ═══════════════════════════════════════════════════════════════════════

const Scene5_Pricing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneOp = interpolate(frame, [S5_START - 10, S5_START + 20], [0, 1], clamp);
  const titleA = spring({ frame: frame - S5_TITLE_IN, fps, config: { damping: 14, stiffness: 120 } });

  const midX = CANVAS_W / 2;

  // Cards
  const cardA = (delay: number) => spring({ frame: frame - S5_CARDS_IN - delay, fps, config: { damping: 12, stiffness: 100 } });
  const noteA = spring({ frame: frame - S5_NOTE_IN, fps, config: { damping: 14, stiffness: 100 } });

  const cards = [
    {
      title: "Managed Zone",
      price: "$0.20",
      unit: "/ zone / month",
      desc: "Per hosted DNS zone",
      color: DNS_BLUE,
      emoji: "📋",
    },
    {
      title: "Queries — Tier 1",
      price: "$0.40",
      unit: "/ million queries",
      desc: "First 1 billion queries/month",
      color: DNS_GREEN,
      emoji: "🔍",
    },
    {
      title: "Queries — Tier 2",
      price: "$0.20",
      unit: "/ million queries",
      desc: "After 1 billion queries/month",
      color: "#8B5CF6",
      emoji: "📈",
    },
  ];

  return (
    <g opacity={sceneOp}>
      {/* Title */}
      <g transform={`translate(${midX} 120) scale(${titleA})`} style={{ opacity: titleA }}>
        <text textAnchor="middle" fontSize={58} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>
          Cloud DNS Pricing
        </text>
        <text y={46} textAnchor="middle" fontSize={26} fontWeight={500} fill={SUBTEXT} fontFamily={fontFamily}>
          Simple, pay-as-you-go pricing — no upfront costs
        </text>
      </g>

      {/* Price cards */}
      {cards.map((c, i) => {
        const a = cardA(i * 15);
        const x = midX - 520 + i * 520;
        const y = 440;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${a})`} style={{ opacity: a, transformOrigin: `${x}px ${y}px` }}>
            <rect x={-200} y={-170} width={400} height={340} rx={20} fill={WHITE} stroke={c.color} strokeWidth={3} />
            {/* Emoji header */}
            <circle cy={-100} r={40} fill={c.color} opacity={0.12} />
            <text textAnchor="middle" y={-84} fontSize={48}>{c.emoji}</text>
            {/* Title */}
            <text textAnchor="middle" y={-30} fontSize={28} fontWeight={800} fill={TEXT} fontFamily={fontFamily}>{c.title}</text>
            {/* Price */}
            <text textAnchor="middle" y={30} fontSize={52} fontWeight={800} fill={c.color} fontFamily={fontFamily}>{c.price}</text>
            <text textAnchor="middle" y={64} fontSize={20} fontWeight={600} fill={SUBTEXT} fontFamily={fontFamily}>{c.unit}</text>
            {/* Description */}
            <rect x={-150} y={85} width={300} height={46} rx={10} fill={c.color} opacity={0.1} />
            <text textAnchor="middle" y={114} fontSize={20} fontWeight={600} fill={c.color} fontFamily={fontFamily}>{c.desc}</text>
          </g>
        );
      })}

      {/* Bottom note */}
      <g style={{ opacity: noteA }} transform={`translate(${midX} 740)`}>
        <rect x={-460} y={-30} width={920} height={56} rx={12} fill={WHITE} stroke="#E2E8F0" strokeWidth={2} />
        <text textAnchor="middle" y={6} fontSize={22} fontWeight={600} fill={SUBTEXT} fontFamily={fontFamily}>
          💡  Service name: dns.googleapis.com · SaaS & APIs · Networking category
        </text>
      </g>

      {/* Programmable badge */}
      <g style={{ opacity: noteA }} transform={`translate(${midX} 840)`}>
        <rect x={-380} y={-28} width={760} height={52} rx={12} fill={DNS_BLUE} opacity={0.08} />
        <text textAnchor="middle" y={4} fontSize={22} fontWeight={600} fill={DNS_BLUE} fontFamily={fontFamily}>
          🔧  Fully programmable — manage via Console, gcloud CLI, or REST API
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
    { end: S1_HOLD_END, label: "1/5  The Problem", color: DNS_RED },
    { end: S2_HOLD_END, label: "2/5  What is DNS?", color: DNS_BLUE },
    { end: S3_HOLD_END, label: "3/5  Why Cloud DNS?", color: DNS_GREEN },
    { end: S4_HOLD_END, label: "4/5  Key Features", color: "#8B5CF6" },
    { end: S5_HOLD_END, label: "5/5  Pricing", color: "#F59E0B" },
  ];
  const idx = scenes.findIndex((s) => frame < s.end);
  const s = scenes[Math.max(0, idx === -1 ? scenes.length - 1 : idx)];
  return (
    <div style={{
      position: "absolute", bottom: 40, right: 60,
      padding: "8px 20px", borderRadius: 999,
      background: WHITE, border: `2px solid ${s.color}`,
      color: TEXT, fontWeight: 700, fontSize: 22, fontFamily,
    }}>
      {s.label}
    </div>
  );
};

const ProgressBar: React.FC<{ frame: number }> = ({ frame }) => {
  const pct = (frame / TOTAL_FRAMES) * 100;
  return (
    <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 5 }}>
      <div style={{ width: `${pct}%`, height: "100%", background: ACCENT, borderRadius: "0 4px 0 0" }} />
    </div>
  );
};

export const CloudDnsIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const sceneIdx = frame < S2_START ? 0 : frame < S3_START ? 1 : frame < S4_START ? 2 : frame < S5_START ? 3 : 4;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, fontFamily }}>
      <svg width={CANVAS_W} height={CANVAS_H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="dns-grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#CBD5E1" strokeWidth="0.8" opacity="0.3" />
          </pattern>
        </defs>
        <rect width={CANVAS_W} height={CANVAS_H} fill="url(#dns-grid)" />

        {sceneIdx === 0 && <Scene1_Problem />}
        {sceneIdx === 1 && <Scene2_WhatIsDns />}
        {sceneIdx === 2 && <Scene3_WhyCloudDns />}
        {sceneIdx === 3 && <Scene4_Features />}
        {sceneIdx === 4 && <Scene5_Pricing />}
      </svg>

      {/* Top-right badge */}
      <div style={{
        position: "absolute", top: 40, right: 60,
        display: "flex", alignItems: "center", gap: 10,
        padding: "8px 20px", borderRadius: 999,
        background: WHITE, border: `2px solid ${DNS_BLUE}`,
        color: TEXT, fontWeight: 700, fontSize: 22, fontFamily,
      }}>
        <img src={staticFile("icons/gcp/cloud_dns.svg")} style={{ width: 32, height: 32 }} />
        Google Cloud DNS
      </div>

      <SceneIndicator frame={frame} />
      <ProgressBar frame={frame} />
    </AbsoluteFill>
  );
};
