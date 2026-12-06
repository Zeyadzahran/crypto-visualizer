import { useMemo } from "react";
import { initialKeys } from "../../algorithms";
import { useLiveSeconds } from "./live";

// Home card preview for a classical cipher: loops one of its real stage scenes
// (picked by `preview` in its cipher.js) on the cipher's sample message. The viewBox trims the
// stage edges and matches the other cards' 1.4 : 1 shape.
export default function ScenePreview({ cipher }) {
  const sec = useLiveSeconds();
  const keys = useMemo(() => initialKeys(cipher), [cipher]);
  const trace = useMemo(() => cipher.trace(cipher.sample, keys, "encrypt"), [cipher, keys]);
  const scene = useMemo(
    () => cipher.scenes(trace).find((s) => s.id === cipher.preview),
    [cipher, trace],
  );
  const View = scene.View;
  return (
    <svg viewBox="30 0 940 671" className="card-svg" aria-hidden="true">
      <View trace={trace} p={((sec * 1000) % scene.dur) / scene.dur} keys={keys} dur={scene.dur} />
    </svg>
  );
}
