import { useEffect, useMemo } from "react";
import { barLayout } from "../scenes/sceneTimeline";

// `steps` (optional): { name, times } — adds ‹ / › buttons that pause on the
// previous / next time in `times` (e.g. the end of each SHA-256 round).
export default function PlayerBar({ player, scenes, activeIndex, steps }) {
  const { toggle } = player;

  // Short scenes get extra room for their labels, so the bar is not linear in time
  const { segments, toPos, toTime } = useMemo(() => barLayout(scenes), [scenes]);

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
            style={{ flexGrow: segments[i].w }}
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
