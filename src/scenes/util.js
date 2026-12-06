// Small animation helpers. Every scene is drawn from a progress value
// (0 → 1), so dragging the timeline back and forth always works.

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// progress of p inside the window [a, b], as 0 → 1
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export const C = {
  paper: "#f1ebdf",
  card: "#fffaf0",
  ink: "#141414",
  red: "#ff4a1c",
  blue: "#2a4dff",
  blueLight: "#c9d1ff",
  yellow: "#ffd23f",
  yellowDark: "#d9a400",
  yellowLight: "#fff0b8",
  grey: "#ddd6c7",
  faint: "#e6dfd1",
};

// Fade-in progress (eased) for something that appears inside the window [a, b].
export const appear = (p, a, b) => easeOut(seg(p, a, b));

// Which step is playing when `p` (0 → 1) is split into `n` equal steps,
// and how far into that step we are (t: 0 → 1).
export function stepAt(p, n) {
  const f = clamp(p, 0, 0.99999) * Math.max(1, n);
  const i = Math.floor(f);
  return { i, t: f - i };
}

// Time per step for scenes that walk through letters one by one:
// slower for short messages, faster for long ones.
export const stepMs = (n) => Math.max(650, Math.min(1700, 16000 / Math.max(1, n)));

// n equal-width tiles centred in [x0, x0 + width]; returns tile width and x(i).
export function rowLayout(n, { width = 900, x0 = 50, maxW = 72, gap = 10 } = {}) {
  const w = Math.min(maxW, (width - (n - 1) * gap) / Math.max(1, n));
  const used = n * w + (n - 1) * gap;
  const start = x0 + (width - used) / 2;
  return { w, x: (i) => start + i * (w + gap) };
}
