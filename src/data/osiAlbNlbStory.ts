// OSI 7-Layer → ALB (Layer 7) → NLB (Layer 4) storytelling composition
// 4 scenes: stack reveal → ALB routing → NLB fails on routes → NLB fix (IP:Port only)

export const FPS = 30;
export const CANVAS_W = 1920;
export const CANVAS_H = 1080;

// ─── Scene 1: OSI 7-Layer Stack ─────────────────────────────────────
export const S1_START = 0;
export const S1_LAYER_STAGGER = 22;   // each layer pops in 22 frames apart
export const S1_FIRST_LAYER = 20;     // first layer appears
export const S1_LABELS_IN = 200;      // after all 7 layers visible, labels animate
export const S1_HIGHLIGHT_L7 = 280;   // Layer 7 starts glowing
export const S1_HIGHLIGHT_L4 = 340;   // Layer 4 starts glowing
export const S1_HOLD_END = 420;

// ─── Scene 2: ALB at Layer 7 — route-based routing ──────────────────
export const S2_START = 430;
export const S2_TITLE_IN = 430;
export const S2_LAYER_ZOOM = 460;     // layer 7 zooms / expands
export const S2_NODES_IN = 490;
export const S2_REQ_START = 560;      // requests begin flying
export const S2_REQ_END = 780;
export const S2_HOLD_END = 840;

// ─── Scene 3: Same requests hit NLB (Layer 4) — FAILS ──────────────
export const S3_START = 850;
export const S3_TITLE_IN = 850;
export const S3_NODES_IN = 880;
export const S3_REQ_START = 940;
export const S3_FAIL_FLASH = 1020;    // big red X / shake on NLB
export const S3_EXPLAIN = 1070;       // explain callout
export const S3_HOLD_END = 1200;

// ─── Scene 4: NLB fix — strip routes, use IP:Port ──────────────────
export const S4_START = 1210;
export const S4_TITLE_IN = 1210;
export const S4_STRIP_ANIM = 1250;    // routes fade / strikethrough
export const S4_NODES_IN = 1300;
export const S4_REQ_START = 1360;
export const S4_REQ_END = 1540;
export const S4_HOLD_END = 1620;

export const TOTAL_FRAMES = 1620; // 54s @ 30fps

// ─── OSI Layer data ─────────────────────────────────────────────────
export interface OsiLayer {
  num: number;
  name: string;
  protocol: string;
  desc: string;
  color: string;
}

export const OSI_LAYERS: OsiLayer[] = [
  { num: 7, name: "Application",  protocol: "HTTP, FTP, DNS",   desc: "What the user sees — URLs, headers, cookies",   color: "#8B5CF6" },
  { num: 6, name: "Presentation", protocol: "SSL/TLS, JPEG",    desc: "Encryption, compression, data formatting",      color: "#A78BFA" },
  { num: 5, name: "Session",      protocol: "NetBIOS, RPC",     desc: "Opens & manages communication sessions",        color: "#7C3AED" },
  { num: 4, name: "Transport",    protocol: "TCP, UDP",         desc: "Reliable delivery — ports, segments, flow ctrl", color: "#0EA5E9" },
  { num: 3, name: "Network",      protocol: "IP, ICMP",         desc: "Addressing & routing across networks",           color: "#06B6D4" },
  { num: 2, name: "Data Link",    protocol: "Ethernet, Wi-Fi",  desc: "Frames, MAC addresses, error detection",         color: "#14B8A6" },
  { num: 1, name: "Physical",     protocol: "Cables, Radio",    desc: "Raw bits on the wire — voltage, light, radio",   color: "#10B981" },
];

// Route examples used across scenes 2–4
export interface RouteExample {
  path: string;
  label: string;
  emoji: string;
  color: string;
}

export const ROUTES: RouteExample[] = [
  { path: "/shoes",       label: "Shoes Server",       emoji: "👟", color: "#EF4444" },
  { path: "/food",        label: "Food Server",        emoji: "🍔", color: "#F59E0B" },
  { path: "/electronics", label: "Electronics Server", emoji: "💻", color: "#8B5CF6" },
];
