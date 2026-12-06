// DES pacing: the first subkeys and rounds play slowly, the rest speed up.

export const DES_KEYS_INTRO_MS = 1500;
const SLOW_KEYS = 2;
const SLOW_KEY_MS = 2200;
const FAST_KEY_MS = 380;

export const desKeyStart = (k) =>
  DES_KEYS_INTRO_MS +
  (k <= SLOW_KEYS ? k * SLOW_KEY_MS : SLOW_KEYS * SLOW_KEY_MS + (k - SLOW_KEYS) * FAST_KEY_MS);
export const desKeyDuration = (k) => (k < SLOW_KEYS ? SLOW_KEY_MS : FAST_KEY_MS);

const SLOW_ROUNDS = 3;
const SLOW_ROUND_MS = 2200;
const FAST_ROUND_MS = 400;

export const desRoundStart = (r) =>
  r <= SLOW_ROUNDS
    ? r * SLOW_ROUND_MS
    : SLOW_ROUNDS * SLOW_ROUND_MS + (r - SLOW_ROUNDS) * FAST_ROUND_MS;
export const desRoundDuration = (r) => (r < SLOW_ROUNDS ? SLOW_ROUND_MS : FAST_ROUND_MS);
