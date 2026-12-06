// Dynamic timeline for Hill cipher so any number of vector blocks plays smoothly.
// First block plays slower so you can trace every product; subsequent blocks speed up.

const SLOW_BLOCKS = 1;
const SLOW_BLOCK_MS = 3800;
const FAST_BLOCK_MS = 1800;

export const hillBlockStart = (b) =>
  b <= SLOW_BLOCKS
    ? b * SLOW_BLOCK_MS
    : SLOW_BLOCKS * SLOW_BLOCK_MS + (b - SLOW_BLOCKS) * FAST_BLOCK_MS;

export const hillBlockDuration = (b) => (b < SLOW_BLOCKS ? SLOW_BLOCK_MS : FAST_BLOCK_MS);

export function buildHillTimeline(blockCount, mode = "encrypt") {
  const count = Math.max(1, blockCount);
  const multDur = hillBlockStart(count) + 500;
  const isDec = mode === "decrypt";

  const list = [
    { id: "nums", label: "text → nums", dur: 3600 },
    { id: "matrix", label: isDec ? "key inverse K⁻¹" : "key matrix K", dur: 4400 },
    { id: "multiply", label: isDec ? "K⁻¹ × C" : "K × P", dur: multDur },
    { id: "mod", label: "mod 26", dur: 4500 },
    { id: "result", label: isDec ? "plaintext" : "ciphertext", dur: 4200 },
  ];

  let t = 0;
  const scenes = list.map((s) => {
    const scene = { ...s, start: t };
    t += s.dur;
    return scene;
  });

  const total = t;

  function locate(time) {
    let i = scenes.findIndex((s) => time < s.start + s.dur);
    if (i === -1) i = scenes.length - 1;
    const scene = scenes[i];
    const local = Math.min(Math.max(0, time - scene.start), scene.dur);
    return { index: i, scene, local, p: local / scene.dur };
  }

  return { scenes, total, locate };
}
