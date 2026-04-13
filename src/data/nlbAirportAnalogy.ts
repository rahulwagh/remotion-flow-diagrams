// NLB Airport Analogy — timing constants
// Two sequential scenes contrasting Passthrough vs Proxy load balancers.

export const FPS = 30;

// Scene A — Passthrough = Direct Flight
export const SCENE_A_START = 0;
export const SCENE_A_TITLE_IN = 0;
export const SCENE_A_NODES_IN = 20;       // airports + ATC tower pop in
export const SCENE_A_PLANE_START = 70;    // single plane begins flight
export const SCENE_A_PLANE_END = 200;     // plane reaches destination
export const SCENE_A_HOLD_END = 260;      // hold before transition

// Scene B — Proxy = Connecting Flight via Hub
export const SCENE_B_START = 270;
export const SCENE_B_TITLE_IN = 270;
export const SCENE_B_NODES_IN = 290;
export const SCENE_B_PLANE1_START = 340;  // client → hub
export const SCENE_B_PLANE1_END = 460;
export const SCENE_B_HUB_GLOW = 460;      // hub glows + "swap" beat
export const SCENE_B_PLANE2_START = 520;  // hub → destination
export const SCENE_B_PLANE2_END = 640;
export const SCENE_B_HOLD_END = 720;

export const TOTAL_FRAMES = 720; // 24s at 30fps

// Layout — 1920×1080 canvas
export const CANVAS_W = 1920;
export const CANVAS_H = 1080;

// Three flight points (shared X positions for both scenes)
export const X_CLIENT = 280;
export const X_MIDDLE = 960;
export const X_DEST = 1640;
export const Y_FLIGHT = 600; // shared baseline for airports + flight path
