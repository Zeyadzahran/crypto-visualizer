import { useEffect, useMemo, useRef, useState } from "react";
import { DES_PRESETS, desTrace, parseBlock64 } from "../crypto/des";
import { DES_SCENES, DES_TOTAL, locateDes } from "../viz/des/desTimeline";
import DesStage from "../viz/des/DesStage";
import { usePlayer } from "../viz/usePlayer";
import NavBar from "../components/NavBar";
import PlayerBar from "../components/PlayerBar";

const encoder = new TextEncoder();

// Convert 8 bytes back to printable ASCII if possible (trimming trailing NUL pads)
function bytesToPrintableAscii(bytes) {
  let end = bytes.length;
  while (end > 0 && bytes[end - 1] === 0) end--;
  if (end === 0) return "";
  for (let i = 0; i < end; i++) {
    if (bytes[i] < 32 || bytes[i] > 126) return null;
  }
  return String.fromCharCode(...bytes.slice(0, end));
}

export default function DesPage({ onNavigate }) {
  const [format, setFormat] = useState(DES_PRESETS[0].format);
  const [blockInput, setBlockInput] = useState(DES_PRESETS[0].block);
  const [keyInput, setKeyInput] = useState(DES_PRESETS[0].key);
  const [mode, setMode] = useState("encrypt");

  const trace = useMemo(() => {
    const blockBytes = parseBlock64(blockInput, format);
    const keyBytes = parseBlock64(keyInput, format);
    return desTrace(blockBytes, keyBytes, mode);
  }, [blockInput, keyInput, format, mode]);

  const player = usePlayer(DES_TOTAL);
  const { restart } = player;
  const now = locateDes(player.time);

  const didMount = useRef(false);
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    const id = setTimeout(restart, 450);
    return () => clearTimeout(id);
  }, [blockInput, keyInput, format, mode, restart]);

  const maxLen = format === "hex" ? 16 : 8;
  const blockCount = format === "hex" ? blockInput.length : encoder.encode(blockInput).length;
  const keyCount = format === "hex" ? keyInput.length : encoder.encode(keyInput).length;

  const onBlockChange = (e) => {
    const raw = e.target.value;
    if (format === "hex") {
      setBlockInput(raw.toUpperCase().replace(/[^0-9A-F]/g, "").slice(0, 16));
    } else if (encoder.encode(raw).length <= 8) {
      setBlockInput(raw);
    }
  };

  const onKeyChange = (e) => {
    const raw = e.target.value;
    if (format === "hex") {
      setKeyInput(raw.toUpperCase().replace(/[^0-9A-F]/g, "").slice(0, 16));
    } else if (encoder.encode(raw).length <= 8) {
      setKeyInput(raw);
    }
  };

  const switchFormat = (nextFmt) => {
    if (nextFmt === format) return;
    if (nextFmt === "hex") {
      setBlockInput(trace.inputHex);
      setKeyInput(trace.keyHex);
    } else {
      const asciiBlock = bytesToPrintableAscii(trace.inputBytes);
      const asciiKey = bytesToPrintableAscii(trace.keyBytes);
      setBlockInput(asciiBlock !== null && asciiBlock.length > 0 ? asciiBlock : "CRYPTO!!");
      setKeyInput(asciiKey !== null && asciiKey.length > 0 ? asciiKey : "SECRET88");
    }
    setFormat(nextFmt);
  };

  const applyPreset = (pr) => {
    setFormat(pr.format);
    setBlockInput(pr.block);
    setKeyInput(pr.key);
    setMode("encrypt");
  };

  const swapToOutput = () => {
    setFormat("hex");
    setBlockInput(trace.outputHex);
    setKeyInput(trace.keyHex);
    setMode((m) => (m === "encrypt" ? "decrypt" : "encrypt"));
  };

  return (
    <div className="page">
      <NavBar current="des" onNavigate={onNavigate} />

      <header className="top">
        <h1>
          DES<span className="dash">-</span>64
        </h1>
        <span className="sticker sticker-blue">x-ray</span>
        <div className="des-inputs">
          <div className="input-wrap input-labeled">
            <span className="field-tag">{mode === "decrypt" ? "cipher" : "block"}</span>
            <input
              value={blockInput}
              onChange={onBlockChange}
              placeholder={format === "hex" ? "16 HEX CHARS" : "8 BYTES"}
              spellCheck={false}
              autoFocus
            />
            <span className="count">
              {blockCount}/{maxLen}
            </span>
          </div>
          <div className="input-wrap input-labeled">
            <span className="field-tag">key</span>
            <input
              value={keyInput}
              onChange={onKeyChange}
              placeholder={format === "hex" ? "16 HEX CHARS" : "8 BYTES"}
              spellCheck={false}
            />
            <span className="count">
              {keyCount}/{maxLen}
            </span>
          </div>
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
            title="Feed current 64-bit output into input and flip mode"
          >
            {mode === "encrypt" ? "decrypt output ⇄" : "encrypt output ⇄"}
          </button>
        </div>

        <div className="tool-group">
          <span className="tool-label">format</span>
          <button
            type="button"
            className={`pill ${format === "hex" ? "on" : ""}`}
            aria-pressed={format === "hex"}
            onClick={() => switchFormat("hex")}
          >
            hex (64b)
          </button>
          <button
            type="button"
            className={`pill ${format === "ascii" ? "on" : ""}`}
            aria-pressed={format === "ascii"}
            onClick={() => switchFormat("ascii")}
          >
            ascii (8B)
          </button>
        </div>

        <div className="tool-group">
          <span className="tool-label">presets</span>
          {DES_PRESETS.map((pr) => {
            const active = format === pr.format && blockInput === pr.block && keyInput === pr.key;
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
      </div>

      <div className="stage stage-compact">
        <DesStage trace={trace} now={now} />
      </div>

      <PlayerBar player={player} scenes={DES_SCENES} total={DES_TOTAL} activeIndex={now.index} />

      <div className="result">
        <span className="result-label">{mode === "decrypt" ? "plain hex" : "cipher hex"}</span>
        <code>{trace.outputHex}</code>
        <span className="result-meta">ascii: &ldquo;{trace.outputAscii}&rdquo;</span>
      </div>
    </div>
  );
}
