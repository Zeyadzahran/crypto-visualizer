import SceneHillNums from "./SceneHillNums";
import SceneHillMatrix from "./SceneHillMatrix";
import SceneHillMultiply from "./SceneHillMultiply";
import SceneHillMod from "./SceneHillMod";
import SceneHillResult from "./SceneHillResult";

const VIEWS = {
  nums: SceneHillNums,
  matrix: SceneHillMatrix,
  multiply: SceneHillMultiply,
  mod: SceneHillMod,
  result: SceneHillResult,
};

export default function HillStage({ trace, now }) {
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
