// DES timeline: 5 scenes with adaptive pacing (first keys & rounds play slow, rest speed up).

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

const list = [
  { id: "ip", label: "64-bit + IP", dur: 4600 },
  { id: "keys", label: "16 subkeys", dur: desKeyStart(16) + 500 },
  { id: "fbox", label: "F-function", dur: 6200 },
  { id: "rounds", label: "16 rounds", dur: desRoundStart(16) + 600 },
  { id: "fp", label: "FP → hex", dur: 4600 },
];

let t = 0;
export const DES_SCENES = list.map((s) => {
  const scene = { ...s, start: t };
  t += s.dur;
  return scene;
});
export const DES_TOTAL = t;

export function locateDes(time) {
  let i = DES_SCENES.findIndex((s) => time < s.start + s.dur);
  if (i === -1) i = DES_SCENES.length - 1;
  const scene = DES_SCENES[i];
  const local = Math.min(Math.max(0, time - scene.start), scene.dur);
  return { index: i, scene, local, p: local / scene.dur };
}
