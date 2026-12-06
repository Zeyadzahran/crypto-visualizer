import { useEffect } from "react";

export default function PlayerBar({ player, scenes, total, activeIndex }) {
  const { toggle } = player;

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

      <div className="track">
        <div className="track-fill" style={{ width: `${(player.time / total) * 100}%` }} />
        {scenes.map((s, i) => (
          <div
            key={s.id}
            className={`track-seg ${i === activeIndex ? "on" : ""}`}
            style={{ flexGrow: s.dur }}
          >
            <span>{s.label}</span>
          </div>
        ))}
        <input
          type="range"
          min={0}
          max={total}
          value={player.time}
          onChange={(e) => player.seek(Number(e.target.value))}
          aria-label="Timeline"
        />
      </div>
    </div>
  );
}
