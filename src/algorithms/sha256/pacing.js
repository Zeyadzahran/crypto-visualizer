// SHA-256 pacing: how long each round / message word plays inside its scene.

// The first rounds play slowly so you can follow them, the rest speed up.
const SLOW_ROUNDS = 3;
const SLOW_MS = 1800;
const FAST_MS = 220;

export const roundStart = (r) =>
  r <= SLOW_ROUNDS ? r * SLOW_MS : SLOW_ROUNDS * SLOW_MS + (r - SLOW_ROUNDS) * FAST_MS;
export const roundDuration = (r) => (r < SLOW_ROUNDS ? SLOW_MS : FAST_MS);

// Message schedule: W0..W15 appear first, then W16..W63 are built one by one.
// The first 3 built words are slow, the rest are quick.
export const WORDS_INTRO_MS = 1500;
const SLOW_WORDS = 3;
const SLOW_WORD_MS = 3000;
const FAST_WORD_MS = 230;
// k = 0 for W16, 1 for W17, ...
export const wordStart = (k) =>
  WORDS_INTRO_MS +
  (k <= SLOW_WORDS ? k * SLOW_WORD_MS : SLOW_WORDS * SLOW_WORD_MS + (k - SLOW_WORDS) * FAST_WORD_MS);
export const wordDuration = (k) => (k < SLOW_WORDS ? SLOW_WORD_MS : FAST_WORD_MS);
