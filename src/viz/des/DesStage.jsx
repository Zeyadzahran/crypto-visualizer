import SceneDesIP from "./SceneDesIP";
import SceneDesKeys from "./SceneDesKeys";
import SceneDesF from "./SceneDesF";
import SceneDesRounds from "./SceneDesRounds";
import SceneDesFinal from "./SceneDesFinal";

const VIEWS = {
  ip: SceneDesIP,
  keys: SceneDesKeys,
  fbox: SceneDesF,
  rounds: SceneDesRounds,
  fp: SceneDesFinal,
};

export default function DesStage({ trace, now }) {
  const View = VIEWS[now.scene.id];
  return (
    <svg viewBox="0 0 1000 600" className="stage-svg" role="img" aria-label={now.scene.label}>
      <text x={40} y={70} className="cap-num">
        0{now.index + 1}
      </text>
      <text x={92} y={70} className="cap">
        {now.scene.label}
      </text>
      <View trace={trace} p={now.p} local={now.local} />
    </svg>
  );
}
