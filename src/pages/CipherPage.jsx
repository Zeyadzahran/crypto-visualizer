import { useEffect, useMemo, useRef, useState } from "react";
import { initialKeys } from "../viz/ciphers";
import { Note } from "../viz/parts";
import { buildTimeline } from "../viz/sceneTimeline";
import { usePlayer } from "../viz/usePlayer";
import NavBar from "../components/NavBar";
import PlayerBar from "../components/PlayerBar";

const lettersOnly = (raw, max) => raw.toUpperCase().replace(/[^A-Z]/g, "").slice(0, max);

// One page for every cipher in src/viz/ciphers.js (classical ones and AES).
// Everything cipher-specific (input rules, keys, trace, scenes) comes from its entry.
export default function CipherPage({ cipher, onNavigate }) {
  // Each mode keeps its own input, because the formats can differ (AES decrypt takes hex).
  const [drafts, setDrafts] = useState({ encrypt: cipher.sample });
  const [keys, setKeys] = useState(() => initialKeys(cipher));
  const [mode, setMode] = useState("encrypt");
  const hasModes = cipher.modes !== false;
  const message = drafts[mode] ?? "";

  const trace = useMemo(() => cipher.trace(message, keys, mode), [cipher, message, keys, mode]);
  const timeline = useMemo(() => buildTimeline(cipher.scenes(trace)), [cipher, trace]);
  const player = usePlayer(timeline.total);
  const { restart } = player;
  const now = timeline.locate(player.time);

  // Replay from the start shortly after the user stops typing
  const didMount = useRef(false);
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    const id = setTimeout(restart, 450);
    return () => clearTimeout(id);
  }, [message, keys, mode, restart]);

  const maxChars = (m) => (typeof cipher.maxChars === "function" ? cipher.maxChars(m) : cipher.maxChars);
  const clean = (raw, m) => (cipher.cleanMessage ?? lettersOnly)(raw, maxChars(m), m);
  const onType = (e) => setDrafts((d) => ({ ...d, [mode]: clean(e.target.value, mode) }));

  // What the output becomes as input for the other mode (null when it can't be typed there)
  const swapIn = trace.error || !trace.output ? null : cipher.swapInput ? cipher.swapInput(trace) : trace.output;
  const other = mode === "encrypt" ? "decrypt" : "encrypt";

  // The first visit to a mode starts from the current output, so decrypt undoes what you just encrypted
  const changeMode = (m) => {
    if (m === mode) return;
    setDrafts((d) => (d[m] !== undefined ? d : { ...d, [m]: swapIn ?? "" }));
    setMode(m);
  };

  const canSwap = hasModes && swapIn !== null;
  const swapToOutput = () => {
    if (!canSwap) return;
    setDrafts((d) => ({ ...d, [other]: swapIn }));
    setMode(other);
  };

  const View = now.scene.View;
  const isDec = mode === "decrypt";

  return (
    <div className="page">
      <NavBar onNavigate={onNavigate} />

      <header className="top">
        <h1>{cipher.title}</h1>
        <div className="input-wrap">
          <input
            value={message}
            onChange={onType}
            placeholder={cipher.placeholder?.(mode) ?? "LETTERS A-Z"}
            spellCheck={false}
            autoFocus
          />
          <span className="count">
            {message.length}/{maxChars(mode)}
          </span>
        </div>
      </header>

      <div className="toolbar">
        {hasModes && (
          <div className="tool-group">
            <span className="tool-label">mode</span>
            {["encrypt", "decrypt"].map((m) => (
              <button
                key={m}
                type="button"
                className={`pill ${mode === m ? "on" : ""}`}
                aria-pressed={mode === m}
                onClick={() => changeMode(m)}
              >
                {m}
              </button>
            ))}
            <button
              type="button"
              className="pill pill-accent"
              onClick={swapToOutput}
              disabled={!canSwap}
              title={canSwap ? "Feed current output into input and flip mode" : "This output can't be used as input for the other mode"}
            >
              {isDec ? "encrypt output ⇄" : "decrypt output ⇄"}
            </button>
          </div>
        )}

        <div className="tool-group">
          {cipher.keys.map((k) => (
            <label key={k.name} className="key-field">
              <span className="tool-label">{k.label}</span>
              <input
                className="key-input"
                style={{ width: k.width }}
                value={keys[k.name]}
                onChange={(e) => setKeys((prev) => ({ ...prev, [k.name]: k.clean(e.target.value) }))}
                spellCheck={false}
              />
            </label>
          ))}
          {trace.error && <span className="status-badge bad">{trace.error}</span>}
        </div>
      </div>

      <div className="stage stage-compact">
        <svg viewBox="0 0 1000 600" className="stage-svg" role="img" aria-label={now.scene.label}>
          <text x={40} y={70} className="cap-num">
            0{now.index + 1}
          </text>
          <text x={92} y={70} className="cap">
            {now.scene.label}
          </text>
          {trace.error ? <Note>{trace.error}</Note> : <View trace={trace} p={now.p} keys={keys} dur={now.scene.dur} />}
        </svg>
      </div>

      <PlayerBar player={player} scenes={timeline.scenes} total={timeline.total} activeIndex={now.index} />

      <div className="result">
        <span className="result-label">{cipher.resultLabel?.(mode) ?? (isDec ? "plain" : "cipher")}</span>
        <code>{(!trace.error && trace.output) || "—"}</code>
        {trace.padText && <span className="result-meta">(padded with {trace.padText})</span>}
      </div>
    </div>
  );
}
