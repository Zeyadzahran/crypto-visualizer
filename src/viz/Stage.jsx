import SceneBits from "./SceneBits";
import ScenePad from "./ScenePad";
import SceneWords from "./SceneWords";
import SceneRounds from "./SceneRounds";
import SceneHash from "./SceneHash";

const SCENE_VIEWS = {
  bits: SceneBits,
  pad: ScenePad,
  words: SceneWords,
  rounds: SceneRounds,
  hash: SceneHash,
};

// One SVG "screen". The active scene draws itself from its progress.
export default function Stage({ trace, now }) {
  const View = SCENE_VIEWS[now.scene.id];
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
