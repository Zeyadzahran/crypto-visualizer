import { useMemo, useState } from "react";
import { initialKeys } from "../algorithms";
import { Note } from "../components/parts";
import { buildTimeline } from "../scenes/sceneTimeline";
import { usePlayer, useRestartOnChange } from "../scenes/usePlayer";
import StageFrame from "../components/StageFrame";
import PlayerBar from "../components/PlayerBar";

const lettersOnly = (raw, { max }) => raw.toUpperCase().replace(/[^A-Z]/g, "").slice(0, max);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// "SHA-256" → SHA<red dash>256
function Title({ text }) {
  const parts = text.split("-");
  return (
    <h1>
      {parts.map((part, i) => (
        <span key={i}>
          {i > 0 && <span className="dash">-</span>}
          {part}
        </span>
      ))}
    </h1>
  );
}

// One page for every algorithm in src/algorithms/index.js.
// Everything algorithm-specific (input rules, keys, presets, trace, scenes) comes from its entry.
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
  useRestartOnChange(restart, [message, keys, mode]);

  const max = typeof cipher.maxChars === "function" ? cipher.maxChars(mode, keys) : cipher.maxChars;
  const onType = (e) => {
    const next = (cipher.cleanMessage ?? lettersOnly)(e.target.value, { max, mode, keys, prev: message });
    setDrafts((d) => ({ ...d, [mode]: next }));
  };

  // Some keys change how the input is written (DES hex ↔ ascii), so the entry may rewrite it too
  const setKey = (name, value) => {
    const next = { ...keys, [name]: value };
    if (!cipher.onKeysChange) return setKeys(next);
    const changed = cipher.onKeysChange(keys, next, drafts);
    setKeys(changed.keys);
    setDrafts(changed.drafts);
  };

  const applyPreset = (preset) => {
    setKeys({ ...keys, ...preset.keys });
    setDrafts({ encrypt: preset.message });
    setMode("encrypt");
  };

  // What the output becomes as input for the other mode (null when it can't be typed there)
  const swapIn =
    trace.error || !trace.output ? null : cipher.swapInput ? cipher.swapInput(trace, keys) : trace.output;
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
  const meta = cipher.resultMeta?.(trace);
  const hasKeys = cipher.keys.length > 0 || Boolean(trace.error);
  const hasToolbar = hasModes || Boolean(cipher.presets) || hasKeys;

  return (
    <div className="page">
      <button type="button" className="home-btn" onClick={() => onNavigate("home")}>
        ← CRYPTO-VIZ
      </button>

      <header className="top">
        <Title text={cipher.title} />
        <div className="input-wrap">
          <input
            value={message}
            onChange={onType}
            placeholder={cipher.placeholder?.(mode, keys) ?? "LETTERS A-Z"}
            spellCheck={false}
            autoFocus
          />
          <span className="count">{cipher.countLabel?.(message, keys) ?? `${message.length}/${max}`}</span>
        </div>
      </header>

      {hasToolbar && (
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

          {cipher.presets && (
            <div className="tool-group">
              <span className="tool-label">presets</span>
              {cipher.presets.map((pr) => {
                const active = Object.entries(pr.keys).every(([name, v]) => same(keys[name], v));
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
          )}

          {hasKeys && (
            <div className="tool-group">
              {cipher.keys.map((k) => {
                // a custom editor (Hill's matrix), a set of choices (DES format), or a text box
                if (k.Editor) {
                  return <k.Editor key={k.name} value={keys[k.name]} onChange={(v) => setKey(k.name, v)} trace={trace} />;
                }
                if (k.choices) {
                  return (
                    <div key={k.name} className="key-field">
                      <span className="tool-label">{k.label}</span>
                      {k.choices.map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          className={`pill ${keys[k.name] === value ? "on" : ""}`}
                          aria-pressed={keys[k.name] === value}
                          onClick={() => setKey(k.name, value)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  );
                }
                return (
                  <label key={k.name} className="key-field">
                    <span className="tool-label">{k.label}</span>
                    <input
                      className="key-input"
                      style={{ width: k.width }}
                      value={keys[k.name]}
                      onChange={(e) => setKey(k.name, k.clean(e.target.value, { keys, prev: keys[k.name] }))}
                      spellCheck={false}
                    />
                  </label>
                );
              })}
              {trace.error && <span className="status-badge bad">{trace.error}</span>}
            </div>
          )}
        </div>
      )}

      <div className="stage stage-compact">
        <StageFrame now={now}>
          {trace.error ? (
            <Note>{trace.error}</Note>
          ) : (
            <View trace={trace} p={now.p} local={now.local} keys={keys} dur={now.scene.dur} />
          )}
        </StageFrame>
      </div>

      <PlayerBar player={player} scenes={timeline.scenes} activeIndex={now.index} steps={cipher.steps?.(timeline)} />

      <div className="result">
        <span className="result-label">{cipher.resultLabel?.(mode) ?? (isDec ? "plain" : "cipher")}</span>
        <code>{(!trace.error && trace.output) || "—"}</code>
        {meta && <span className="result-meta">{meta}</span>}
      </div>
    </div>
  );
}
