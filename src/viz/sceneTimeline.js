// Turns a list of scenes [{ id, label, dur, ... }] into a playable timeline:
// each scene gets a `start`, and `locate(time)` says which scene is playing
// and how far into it we are (`p`: 0 → 1).
export function buildTimeline(list) {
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

// Width share of each scene on the timeline bar. Mostly by duration, but every scene
// gets at least 85% of an equal share so short scenes still have room for their label.
// Returns [{ x, w }] as fractions of the bar (0 → 1).
function segmentLayout(scenes) {
  const n = scenes.length;
  const min = 0.85 / n;
  const fixed = new Set();
  let widths;
  for (;;) {
    const freeDur = scenes.reduce((sum, s, i) => (fixed.has(i) ? sum : sum + s.dur), 0);
    const rest = 1 - min * fixed.size;
    widths = scenes.map((s, i) => (fixed.has(i) ? min : (rest * s.dur) / freeDur));
    const tooSmall = widths.map((w, i) => (!fixed.has(i) && w < min ? i : -1)).filter((i) => i >= 0);
    if (tooSmall.length === 0) break;
    tooSmall.forEach((i) => fixed.add(i));
  }
  let x = 0;
  return widths.map((w) => {
    const seg = { x, w };
    x += w;
    return seg;
  });
}

// Everything the player bar needs: each scene's segment ({ x, w } as fractions of
// the bar) and the mapping between time (ms) and bar position (0 → 1).
export function barLayout(scenes) {
  const segments = segmentLayout(scenes);
  const toPos = (time) => {
    let i = scenes.findIndex((s) => time < s.start + s.dur);
    if (i === -1) i = scenes.length - 1;
    const local = Math.min(Math.max(0, time - scenes[i].start), scenes[i].dur);
    return segments[i].x + (segments[i].w * local) / scenes[i].dur;
  };
  const toTime = (pos) => {
    let i = segments.findIndex((g) => pos < g.x + g.w);
    if (i === -1) i = scenes.length - 1;
    return scenes[i].start + ((pos - segments[i].x) / segments[i].w) * scenes[i].dur;
  };
  return { segments, toPos, toTime };
}
