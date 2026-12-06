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
