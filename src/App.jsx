import { useEffect, useMemo, useState } from "react";
import { sha256Trace } from "./crypto/sha256";
import { SCENES, TOTAL, locate } from "./viz/timeline";
import { usePlayer } from "./viz/usePlayer";
import Stage from "./viz/Stage";

// Keep the message inside one 512-bit block (55 bytes + 1 + 8 length bytes = 64),
// so the whole hash is a single run through the machine.
const MAX_BYTES = 55;
const encoder = new TextEncoder();

export default function App() {
  const [message, setMessage] = useState("abc");
  const trace = useMemo(() => sha256Trace(encoder.encode(message)), [message]);
  const player = usePlayer(TOTAL);
  const { restart, toggle } = player;
  const now = locate(player.time);

  // Replay from the start shortly after the user stops typing
  useEffect(() => {
    const id = setTimeout(restart, 450);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message]);

  // Space = play / pause (unless typing in the box)
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Space" && e.target.tagName !== "INPUT") {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  const onType = (e) => {
    const v = e.target.value;
    if (encoder.encode(v).length <= MAX_BYTES) setMessage(v);
  };

  return (
    <div className="page">
      <header className="top">
        <h1>
          SHA<span className="dash">-</span>256
        </h1>
        <span className="sticker">x-ray</span>
        <div className="input-wrap">
          <input value={message} onChange={onType} placeholder="type anything" spellCheck={false} autoFocus />
          <span className="count">
            {encoder.encode(message).length}/{MAX_BYTES}
          </span>
        </div>
      </header>

      <div className="stage">
        <Stage trace={trace} now={now} />
      </div>

      <div className="controls">
        <button className="ctl play" onClick={player.toggle} aria-label={player.isPlaying ? "Pause" : "Play"}>
          {player.isPlaying ? "❚❚" : "▶"}
        </button>
        <button className="ctl" onClick={player.restart} aria-label="Restart">↺</button>
        <button className="ctl speed" onClick={player.toggleSpeed} aria-label="Speed">
          {player.speed}×
        </button>

        <div className="track">
          <div className="track-fill" style={{ width: `${(player.time / TOTAL) * 100}%` }} />
          {SCENES.map((s, i) => (
            <div
              key={s.id}
              className={`track-seg ${i === now.index ? "on" : ""}`}
              style={{ flexGrow: s.dur }}
            >
              <span>{s.label}</span>
            </div>
          ))}
          <input
            type="range"
            min={0}
            max={TOTAL}
            value={player.time}
            onChange={(e) => player.seek(Number(e.target.value))}
            aria-label="Timeline"
          />
        </div>
      </div>

      <div className="result">
        <span className="result-label">hash</span>
        <code>{trace.hash}</code>
      </div>
    </div>
  );
}
