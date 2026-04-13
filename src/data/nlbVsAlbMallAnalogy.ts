// NLB vs ALB — Shopping Mall Analogy timing constants
export const FPS = 30;

// Scene 1 — NLB = Parking Attendant
export const S1_TITLE_IN = 0;
export const S1_NODES_IN = 25;
export const S1_CARS_START = 80;   // cars begin streaming through gate
export const S1_CARS_END = 320;    // last car parked
export const S1_HOLD_END = 380;

// Scene 2 — ALB = Mall Information Desk
export const S2_START = 390;
export const S2_TITLE_IN = 390;
export const S2_NODES_IN = 415;
export const S2_USERS_START = 470; // users with speech bubbles begin
export const S2_USERS_END = 740;
export const S2_HOLD_END = 810;

export const TOTAL_FRAMES = 810; // 27s @ 30fps

export const CANVAS_W = 1920;
export const CANVAS_H = 1080;
