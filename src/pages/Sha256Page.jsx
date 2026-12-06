import { useEffect, useMemo, useRef, useState } from "react";
import { sha256Trace } from "../crypto/sha256";
import { ROUND_STOPS, SCENES, TOTAL, locate } from "../viz/timeline";
import { usePlayer } from "../viz/usePlayer";
import Stage from "../viz/Stage";
import NavBar from "../components/NavBar";
import PlayerBar from "../components/PlayerBar";

// Keep the message inside one 512-bit block (55 bytes + 1 + 8 length bytes = 64),
// so the whole hash is a single run through the machine.
const MAX_BYTES = 55;
const encoder = new TextEncoder();

export default function Sha256Page({ onNavigate }) {
  const [message, setMessage] = useState("abc");
  const trace = useMemo(() => sha256Trace(encoder.encode(message)), [message]);
  const player = usePlayer(TOTAL);
  const { restart } = player;
  const now = locate(player.time);

  const didMount = useRef(false);

  // Replay from the start shortly after the user stops typing (skip initial mount)
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    const id = setTimeout(restart, 450);
    return () => clearTimeout(id);
  }, [message, restart]);

  const onType = (e) => {
    const v = e.target.value;
    if (encoder.encode(v).length <= MAX_BYTES) setMessage(v);
  };

  return (
    <div className="page">
      <NavBar onNavigate={onNavigate} />

      <header className="top">
        <h1>
          SHA<span className="dash">-</span>256
        </h1>
        <div className="input-wrap">
          <input value={message} onChange={onType} placeholder="type anything" spellCheck={false} autoFocus />
          <span className="count">
            {encoder.encode(message).length}/{MAX_BYTES} bytes
          </span>
        </div>
      </header>

      <div className="stage">
        <Stage trace={trace} now={now} />
      </div>

      <PlayerBar
        player={player}
        scenes={SCENES}
        total={TOTAL}
        activeIndex={now.index}
        steps={{ name: "round", times: ROUND_STOPS }}
      />

      <div className="result">
        <span className="result-label">hash</span>
        <code>{trace.hash}</code>
      </div>
    </div>
  );
}
