"use client";
/** Optional sound effects (Web Audio, no files) and haptic feedback. */

let ctx: AudioContext | null = null;

function tone(freq: number, ms: number, type: OscillatorType = "sine", gain = 0.05, delay = 0) {
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const t = ctx.currentTime + delay / 1000;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + ms / 1000);
  } catch {
    /* audio not available */
  }
}

export type FeedbackKind = "key" | "invalid" | "win" | "lose";

export function playFeedback(kind: FeedbackKind, opts: { sound: boolean; vibration: boolean }) {
  if (opts.sound) {
    if (kind === "key") tone(660, 40, "triangle", 0.03);
    if (kind === "invalid") { tone(200, 120, "square", 0.03); tone(160, 160, "square", 0.03, 120); }
    if (kind === "win") [523, 659, 784, 1047].forEach((f, i) => tone(f, 180, "sine", 0.05, i * 120));
    if (kind === "lose") [392, 330, 262].forEach((f, i) => tone(f, 220, "sine", 0.04, i * 160));
  }
  if (opts.vibration && typeof navigator !== "undefined" && "vibrate" in navigator) {
    const pattern = kind === "key" ? 8 : kind === "invalid" ? [40, 40, 40] : kind === "win" ? [60, 40, 60, 40, 120] : [120];
    try { navigator.vibrate(pattern); } catch { /* ignore */ }
  }
}

/** Lightweight canvas confetti (~1 KB). Skipped when reduced motion is requested. */
export function confetti() {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60";
  document.body.appendChild(canvas);
  const c = canvas.getContext("2d");
  if (!c) return canvas.remove();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  c.scale(dpr, dpr);
  const colors = ["#2E7D4F", "#D9A52B", "#C8102E", "#ffffff", "#3B82F6"];
  const parts = Array.from({ length: 110 }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 120,
    y: innerHeight / 3,
    vx: (Math.random() - 0.5) * 9,
    vy: Math.random() * -9 - 3,
    r: Math.random() * 6 + 3,
    a: Math.random() * Math.PI,
    va: (Math.random() - 0.5) * 0.3,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  const start = performance.now();
  const frame = (now: number) => {
    const t = now - start;
    c.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      p.vy += 0.25;
      p.x += p.vx;
      p.y += p.vy;
      p.a += p.va;
      c.save();
      c.globalAlpha = Math.max(0, 1 - t / 2600);
      c.translate(p.x, p.y);
      c.rotate(p.a);
      c.fillStyle = p.color;
      c.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      c.restore();
    }
    if (t < 2600) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}
