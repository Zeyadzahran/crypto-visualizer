import { useEffect, useMemo } from "react";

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

// `steps` (optional): { name, times } — adds ‹ / › buttons that pause on the
// previous / next time in `times` (e.g. the end of each SHA-256 round).
export default function PlayerBar({ player, scenes, activeIndex, steps }) {
  const { toggle } = player;

  // The bar isn't linear in time any more, so map time ↔ bar position scene by scene
  const layout = useMemo(() => segmentLayout(scenes), [scenes]);
  const toPos = (time) => {
    let i = scenes.findIndex((s) => time < s.start + s.dur);
    if (i === -1) i = scenes.length - 1;
    const local = Math.min(Math.max(0, time - scenes[i].start), scenes[i].dur);
    return layout[i].x + (layout[i].w * local) / scenes[i].dur;
  };
  const toTime = (pos) => {
    let i = layout.findIndex((g) => pos < g.x + g.w);
    if (i === -1) i = scenes.length - 1;
    return scenes[i].start + ((pos - layout[i].x) / layout[i].w) * scenes[i].dur;
  };

  const stepTo = (dir) => {
    const t = player.time;
    const target = dir < 0 ? steps.times.findLast((x) => x < t - 1) : steps.times.find((x) => x > t + 1);
    if (target === undefined) return;
    player.pause();
    player.seek(target);
  };

  // Space = play / pause (works after scrubbing range input; ignores text inputs & buttons)
  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== "Space") return;
      const el = e.target;
      const tag = el?.tagName;
      const isInteractive =
        (tag === "INPUT" && el.type !== "range") ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        tag === "BUTTON" ||
        el?.isContentEditable;
      if (!isInteractive) {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  return (
    <div className="controls">
      <button
        type="button"
        className="ctl play"
        onClick={player.toggle}
        aria-label={player.isPlaying ? "Pause" : "Play"}
      >
        {player.isPlaying ? "❚❚" : "▶"}
      </button>
      <button type="button" className="ctl" onClick={player.restart} aria-label="Restart">
        ↺
      </button>
      <button type="button" className="ctl speed" onClick={player.toggleSpeed} aria-label="Speed">
        {player.speed}×
      </button>
      {steps && (
        <>
          <button type="button" className="ctl step" onClick={() => stepTo(-1)} aria-label={`Previous ${steps.name}`}>
            ‹ {steps.name}
          </button>
          <button type="button" className="ctl step" onClick={() => stepTo(1)} aria-label={`Next ${steps.name}`}>
            {steps.name} ›
          </button>
        </>
      )}

      <div className="track">
        <div className="track-fill" style={{ width: `${toPos(player.time) * 100}%` }} />
        {scenes.map((s, i) => (
          <div
            key={s.id}
            className={`track-seg ${i === activeIndex ? "on" : ""}`}
            style={{ flexGrow: layout[i].w }}
          >
            <span>{s.label}</span>
          </div>
        ))}
        <input
          type="range"
          min={0}
          max={1}
          step="any"
          value={toPos(player.time)}
          onChange={(e) => player.seek(toTime(Number(e.target.value)))}
          aria-label="Timeline"
        />
      </div>
    </div>
  );
}
