// Google Cloud DNS — Intro composition timing constants
// 5 scenes: The Problem → What is DNS → Why Cloud DNS → Features → Pricing

export const FPS = 30;
export const CANVAS_W = 1920;
export const CANVAS_H = 1080;

// ─── Scene 1: The Problem — names vs numbers ────────────────────────
export const S1_START = 0;
export const S1_TITLE_IN = 0;
export const S1_HUMAN_IN = 30;       // human side appears
export const S1_COMPUTER_IN = 60;    // computer side appears
export const S1_QUESTION = 120;      // "How do they talk?" question mark
export const S1_HOLD_END = 210;

// ─── Scene 2: What is DNS — the phone book ──────────────────────────
export const S2_START = 220;
export const S2_TITLE_IN = 220;
export const S2_BOOK_IN = 260;       // phone book visual
export const S2_QUERY_START = 310;   // www.google.com typed
export const S2_TRANSLATE = 380;     // arrow flips to IP
export const S2_RESULT = 430;        // 74.125.29.101 appears
export const S2_HOLD_END = 500;

// ─── Scene 3: Why Cloud DNS — pain points vs solution ───────────────
export const S3_START = 510;
export const S3_TITLE_IN = 510;
export const S3_PAIN_IN = 550;       // pain points appear one by one
export const S3_PAIN_STAGGER = 30;
export const S3_SOLUTION_IN = 720;   // Cloud DNS swoops in
export const S3_HOLD_END = 840;

// ─── Scene 4: Google Cloud DNS Features ─────────────────────────────
export const S4_START = 850;
export const S4_TITLE_IN = 850;
export const S4_ICON_IN = 890;       // big Cloud DNS icon
export const S4_FEAT_STAGGER = 24;   // features appear staggered
export const S4_FEAT_START = 920;
export const S4_FLOW_IN = 1100;      // mini flow: user → DNS → IP → server
export const S4_HOLD_END = 1260;

// ─── Scene 5: Pricing at a Glance ───────────────────────────────────
export const S5_START = 1270;
export const S5_TITLE_IN = 1270;
export const S5_CARDS_IN = 1310;
export const S5_NOTE_IN = 1400;
export const S5_HOLD_END = 1500;

export const TOTAL_FRAMES = 1500; // 50s @ 30fps

// ─── Feature list ───────────────────────────────────────────────────
export interface Feature {
  emoji: string;
  title: string;
  desc: string;
  color: string;
}

export const FEATURES: Feature[] = [
  { emoji: "📈", title: "Scalable",        desc: "Millions of zones & records",             color: "#3B82F6" },
  { emoji: "🛡️", title: "Reliable",        desc: "100% SLA on Google's infrastructure",     color: "#10B981" },
  { emoji: "⚡", title: "Low Latency",     desc: "Anycast DNS on Google's global network",  color: "#F59E0B" },
  { emoji: "🔧", title: "Programmable",    desc: "UI, gcloud CLI, or REST API",             color: "#8B5CF6" },
  { emoji: "🏷️", title: "Authoritative",   desc: "Managed authoritative DNS service",       color: "#EF4444" },
  { emoji: "💰", title: "Cost-Effective",  desc: "Pay per zone + per million queries",      color: "#EC4899" },
];

// ─── Pain points for self-managed DNS ───────────────────────────────
export interface PainPoint {
  emoji: string;
  text: string;
}

export const PAIN_POINTS: PainPoint[] = [
  { emoji: "💀", text: "Single point of failure — DNS goes down, everything goes down" },
  { emoji: "📉", text: "Manual scaling — traffic spikes overwhelm your DNS server" },
  { emoji: "🔧", text: "Complex setup — BIND configs, zone transfers, DNSSEC" },
  { emoji: "🌍", text: "No global reach — high latency for users far from your server" },
  { emoji: "💸", text: "Hidden costs — hardware, maintenance, on-call engineers" },
];
