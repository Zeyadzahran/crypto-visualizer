// AES key expansion pacing: how long the scene runs and which word is being built at a time.
// First 4 computed words play slowly so the g-function can be followed, the rest quickly.
const SLOW_WORDS = 4;
const SLOW_MS = 1800;
const FAST_MS = 200;
export const AES_KEYS_MS = 1200 + SLOW_WORDS * SLOW_MS + (40 - SLOW_WORDS) * FAST_MS + 1200;

export function wordAt(ms) {
  const t = ms - 1200;
  if (t < 0) return { j: -1, t: 0 };
  if (t < SLOW_WORDS * SLOW_MS) return { j: Math.floor(t / SLOW_MS), t: (t % SLOW_MS) / SLOW_MS };
  const j = SLOW_WORDS + Math.floor((t - SLOW_WORDS * SLOW_MS) / FAST_MS);
  return j >= 40 ? { j: 40, t: 1 } : { j, t: ((t - SLOW_WORDS * SLOW_MS) % FAST_MS) / FAST_MS };
}
