import { useEffect, useMemo, useRef, useState } from "react";
import { HILL_PRESETS, hillTrace, mod } from "../crypto/hill";
import { buildHillTimeline } from "../viz/hill/hillTimeline";
import HillStage from "../viz/hill/HillStage";
import { usePlayer } from "../viz/usePlayer";
import NavBar from "../components/NavBar";
import PlayerBar from "../components/PlayerBar";

const MAX_CHARS = 12;

export default function HillPage({ onNavigate }) {
  const [message, setMessage] = useState(HILL_PRESETS[0].sample);
  const [matrix, setMatrix] = useState(HILL_PRESETS[0].matrix);
  const [drafts, setDrafts] = useState(() =>
    HILL_PRESETS[0].matrix.map((row) => row.map(String)),
  );
  const [mode, setMode] = useState("encrypt");

  const trace = useMemo(() => hillTrace(message, matrix, mode), [message, matrix, mode]);
  const timeline = useMemo(
    () => buildHillTimeline(trace.blocks.length, mode),
    [trace.blocks.length, mode],
  );
  const player = usePlayer(timeline.total);
  const { restart } = player;
  const now = timeline.locate(player.time);

  const matrixKey = JSON.stringify(matrix);
  const didMount = useRef(false);
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    const id = setTimeout(restart, 450);
    return () => clearTimeout(id);
  }, [message, matrixKey, mode, restart]);

  const onType = (e) => {
    const v = e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, MAX_CHARS);
    setMessage(v);
  };

  const applyPreset = (preset) => {
    const copy = preset.matrix.map((row) => [...row]);
    setMatrix(copy);
    setDrafts(copy.map((row) => row.map(String)));
    setMessage(preset.sample);
    setMode("encrypt");
  };

  const onCellChange = (r, c, rawVal) => {
    if (!/^-?\d*$/.test(rawVal)) return;
    setDrafts((prev) => prev.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? rawVal : v))));
    const parsed = Number.parseInt(rawVal, 10);
    if (!Number.isNaN(parsed)) {
      const val = mod(parsed, 26);
      setMatrix((prev) => prev.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? val : v))));
    }
  };

  const onCellBlur = (r, c) => {
    setDrafts((prev) =>
      prev.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? String(matrix[r][c]) : v))),
    );
  };

  const swapToOutput = () => {
    if (!trace.canRun || !trace.clean) return;
    if (mode === "encrypt" && !trace.invertible) return;
    setMessage(trace.output.slice(0, MAX_CHARS));
    setMode((m) => (m === "encrypt" ? "decrypt" : "encrypt"));
  };

  const canSwap = trace.canRun && Boolean(trace.clean) && (mode === "decrypt" || trace.invertible);

  return (
    <div className="page">
      <NavBar current="hill" onNavigate={onNavigate} />

      <header className="top">
        <h1>
          HILL<span className="dash">-</span>26
        </h1>
        <span className="sticker sticker-red">x-ray</span>
        <div className="input-wrap">
          <input
            value={message}
            onChange={onType}
            placeholder="LETTERS A-Z"
            spellCheck={false}
            autoFocus
          />
          <span className="count">
            {message.length}/{MAX_CHARS}
          </span>
        </div>
      </header>

      <div className="toolbar">
        <div className="tool-group">
          <span className="tool-label">mode</span>
          <button
            type="button"
            className={`pill ${mode === "encrypt" ? "on" : ""}`}
            aria-pressed={mode === "encrypt"}
            onClick={() => setMode("encrypt")}
          >
            encrypt
          </button>
          <button
            type="button"
            className={`pill ${mode === "decrypt" ? "on" : ""}`}
            aria-pressed={mode === "decrypt"}
            onClick={() => setMode("decrypt")}
          >
            decrypt
          </button>
          <button
            type="button"
            className="pill pill-accent"
            onClick={swapToOutput}
            disabled={!canSwap}
            title={
              mode === "encrypt" && !trace.invertible
                ? "Key must be invertible mod 26 to decrypt"
                : "Feed current output into input and flip mode"
            }
          >
            {mode === "encrypt" ? "decrypt output ⇄" : "encrypt output ⇄"}
          </button>
        </div>

        <div className="tool-group">
          <span className="tool-label">presets</span>
          {HILL_PRESETS.map((pr) => {
            const active = JSON.stringify(pr.matrix) === matrixKey;
            return (
              <button
                key={pr.id}
                type="button"
                className={`pill ${active ? "on" : ""}`}
                aria-pressed={active}
                onClick={() => applyPreset(pr)}
              >
                {pr.label}
              </button>
            );
          })}
        </div>

        <div className="tool-group matrix-group">
          <span className="tool-label">
            K ({trace.n}×{trace.n})
          </span>
          <div className="mini-matrix" style={{ gridTemplateColumns: `repeat(${trace.n}, 44px)` }}>
            {drafts.map((row, r) =>
              row.map((val, c) => (
                <input
                  key={`${r}-${c}`}
                  type="text"
                  inputMode="numeric"
                  value={val}
                  onChange={(e) => onCellChange(r, c, e.target.value)}
                  onBlur={() => onCellBlur(r, c)}
                  aria-label={`Key matrix row ${r + 1} column ${c + 1}`}
                />
              )),
            )}
          </div>
          <span className={`status-badge ${trace.invertible ? "ok" : "bad"}`}>
            det={trace.detMod26} {trace.invertible ? "✓" : "✗"}
          </span>
        </div>
      </div>

      <div className="stage stage-compact">
        <HillStage trace={trace} now={now} />
      </div>

      <PlayerBar player={player} scenes={timeline.scenes} total={timeline.total} activeIndex={now.index} />

      <div className="result">
        <span className="result-label">{mode === "decrypt" ? "plain" : "cipher"}</span>
        <code>{trace.output || "—"}</code>
        {trace.padCount > 0 && <span className="result-meta">(padded with {trace.padCount}× X)</span>}
      </div>
    </div>
  );
}
