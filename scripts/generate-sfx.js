/**
 * Generates all sound effects for AIBrandingQuestion as WAV files.
 * Run with:  node scripts/generate-sfx.js
 *
 * No external dependencies — uses only Node.js built-ins + math.
 */

const fs   = require("fs");
const path = require("path");

const SAMPLE_RATE = 44100;
const OUT_DIR     = path.join(__dirname, "..", "public", "sfx");

// ─── WAV writer ──────────────────────────────────────────────────────────────

function writeWav(filename, samples) {
  const dataSize = samples.length * 2;          // 16-bit = 2 bytes/sample
  const buf      = Buffer.alloc(44 + dataSize);

  buf.write("RIFF",  0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE",  8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16,          16);           // PCM chunk size
  buf.writeUInt16LE(1,           20);           // PCM format
  buf.writeUInt16LE(1,           22);           // mono
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);       // byteRate
  buf.writeUInt16LE(2,           32);           // blockAlign
  buf.writeUInt16LE(16,          34);           // bitsPerSample
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize,    40);

  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.writeFileSync(filename, buf);
  console.log("  created:", path.basename(filename));
}

function silence(durationSec) {
  return new Float32Array(Math.floor(SAMPLE_RATE * durationSec));
}

// ─── 1. strip-whoosh.wav ─────────────────────────────────────────────────────
// Sine sweep 700 Hz → 80 Hz mixed with soft noise — plays as strip slides up.

function generateStripWhoosh() {
  const n       = Math.floor(SAMPLE_RATE * 0.45);
  const samples = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t    = i / SAMPLE_RATE;
    const p    = i / n;                          // 0 → 1

    // Frequency sweeps downward (feels like rushing upward)
    const freq = 700 * Math.pow(80 / 700, p);
    const sine = Math.sin(2 * Math.PI * freq * t);

    // Thin noise layer for air texture
    const noise = (Math.random() * 2 - 1) * 0.18;

    // Envelope: fast rise, smooth fall
    const env = Math.sin(Math.PI * p) * (1 - p * 0.4);

    samples[i] = (sine * 0.65 + noise) * env * 0.72;
  }
  return samples;
}

// ─── 2. card-pop.wav ─────────────────────────────────────────────────────────
// Short percussive sine pop — plays each time a card springs in.

function generateCardPop() {
  const n       = Math.floor(SAMPLE_RATE * 0.14);
  const samples = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const p = i / n;

    // Two pitches layered: high body + low body
    const hi = Math.sin(2 * Math.PI * 900 * (1 - p * 0.5) * t);
    const lo = Math.sin(2 * Math.PI * 380 * (1 - p * 0.3) * t);

    // Sharp attack, exponential decay
    const env = Math.exp(-p * 14);

    samples[i] = (hi * 0.55 + lo * 0.45) * env * 0.85;
  }
  return samples;
}

// ─── 3. text-swoosh.wav ──────────────────────────────────────────────────────
// High-pass noise burst with a sine sweep — plays as Q1/Q2 text slides in.

function generateTextSwoosh() {
  const n       = Math.floor(SAMPLE_RATE * 0.28);
  const samples = new Float32Array(n);

  let prev = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const p = i / n;

    // High-pass tinted noise (simple 1-pole IIR)
    const raw      = Math.random() * 2 - 1;
    const filtered = raw - prev * 0.6;
    prev = raw;

    // Thin sine sweep for tonal character
    const freq  = 2400 * (1 - p * 0.65);
    const sweep = Math.sin(2 * Math.PI * freq * t) * 0.25;

    // Envelope: instant attack, gentle decay
    const env = Math.exp(-p * 7) * Math.min(1, p * 30);

    samples[i] = (filtered * 0.55 + sweep) * env * 0.58;
  }
  return samples;
}

// ─── 4. question-impact.wav ──────────────────────────────────────────────────
// Deep low-frequency thud + short noise punch — plays as "?" marks pop in.

function generateQuestionImpact() {
  const n       = Math.floor(SAMPLE_RATE * 0.55);
  const samples = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const p = i / n;

    // Sub bass pitch drops 90 Hz → 28 Hz (body of the impact)
    const freq = 90 * Math.exp(-p * 4.5);
    const thud = Math.sin(2 * Math.PI * freq * t);

    // Noise transient — punchy crack at the very start
    const crack = (Math.random() * 2 - 1) * Math.exp(-p * 28);

    // Mid-range click for presence
    const click = Math.sin(2 * Math.PI * 320 * t) * Math.exp(-p * 35);

    // Envelope: instant, medium tail
    const env = Math.exp(-p * 4.8);

    samples[i] = (thud * 0.65 + crack * 0.22 + click * 0.13) * env * 0.92;
  }
  return samples;
}

// ─── Run ─────────────────────────────────────────────────────────────────────

fs.mkdirSync(OUT_DIR, { recursive: true });

console.log("Generating sound effects → public/sfx/\n");

writeWav(path.join(OUT_DIR, "strip-whoosh.wav"),    generateStripWhoosh());
writeWav(path.join(OUT_DIR, "card-pop.wav"),         generateCardPop());
writeWav(path.join(OUT_DIR, "text-swoosh.wav"),      generateTextSwoosh());
writeWav(path.join(OUT_DIR, "question-impact.wav"),  generateQuestionImpact());

console.log("\nDone. All 4 SFX ready in public/sfx/");
