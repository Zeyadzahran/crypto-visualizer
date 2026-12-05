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
