import { useMemo, useState } from "react";
import { sha256Trace } from "../crypto/sha256";
import { ROUND_STOPS, SHA_TIMELINE } from "../viz/sha/timeline";
import { usePlayer, useRestartOnChange } from "../viz/usePlayer";
import StageFrame from "../viz/StageFrame";
import NavBar from "../components/NavBar";
import PlayerBar from "../components/PlayerBar";

// Keep the message inside one 512-bit block (55 bytes + 1 + 8 length bytes = 64),
// so the whole hash is a single run through the machine.
const MAX_BYTES = 55;
const encoder = new TextEncoder();

export default function Sha256Page({ onNavigate }) {
  const [message, setMessage] = useState("abc");
  const trace = useMemo(() => sha256Trace(encoder.encode(message)), [message]);
  const player = usePlayer(SHA_TIMELINE.total);
  const { restart } = player;
  const now = SHA_TIMELINE.locate(player.time);
  const View = now.scene.View;

  // Replay from the start shortly after the user stops typing
  useRestartOnChange(restart, [message]);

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
        <StageFrame now={now}>
          <View trace={trace} p={now.p} local={now.local} />
        </StageFrame>
      </div>

      <PlayerBar
        player={player}
        scenes={SHA_TIMELINE.scenes}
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
