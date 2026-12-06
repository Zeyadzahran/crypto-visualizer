// The "video" is a list of scenes, each with a duration in milliseconds.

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

const list = [
  { id: "bits", label: "text → bits", dur: 3500 },
  { id: "pad", label: "pad to 512", dur: 4500 },
  { id: "words", label: "16 → 64 words", dur: wordStart(48) + 600 },
  { id: "rounds", label: "64 rounds", dur: roundStart(64) + 600 },
  { id: "hash", label: "add → hash", dur: 4500 },
];

let t = 0;
export const SCENES = list.map((s) => {
  const scene = { ...s, start: t };
  t += s.dur;
  return scene;
});
export const TOTAL = t;

// Which scene is playing at `time`, and how far into it we are.
export function locate(time) {
  let i = SCENES.findIndex((s) => time < s.start + s.dur);
  if (i === -1) i = SCENES.length - 1;
  const scene = SCENES[i];
  const local = Math.min(time - scene.start, scene.dur);
  return { index: i, scene, local, p: local / scene.dur };
}

// Times where each of the 64 rounds has just finished (new a…h are in place).
// The player's "round" buttons pause on these so two rounds can be compared.
const roundsScene = SCENES.find((s) => s.id === "rounds");
export const ROUND_STOPS = Array.from({ length: 64 }, (_, r) => roundsScene.start + roundStart(r + 1) - 1);
