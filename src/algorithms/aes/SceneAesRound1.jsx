import { Hint } from "../../components/parts";
import { stepAt } from "../../scenes/util";
import OpView from "./OpView";

// ---------- 4. round 1, operation by operation ----------
export default function SceneAesRound1({ trace, p }) {
  const ops = trace.rounds[0].ops;
  const { i, t } = stepAt(p, ops.length);
  return (
    <g>
      <Hint>
        round 1 · step {i + 1} of {ops.length}: {ops.map((o) => o.name).join(" → ")}
      </Hint>
      <OpView op={ops[i]} t={t} />
    </g>
  );
}
