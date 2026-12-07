import { Arrow, Note, ProgressRows } from "../../components/parts";
import { C, appear, stepAt } from "../../scenes/util";
import AlphabetRows from "./AlphabetRows";
import { colX } from "./layout";

// Mono scene 2: swap each message letter using the two rows.
export default function SceneMonoSwap({ trace, p }) {
  const { steps } = trace;
  if (steps.length === 0) return <Note>type letters A–Z to start</Note>;
  const dec = trace.mode === "decrypt";
  const { i, t } = stepAt(p, steps.length);
  const col = steps[i].idx;
  const go = appear(t, 0.25, 0.6);
  return (
    <g>
      <ProgressRows
        inTokens={[...trace.input]}
        outTokens={steps.map((s) => s.out)}
        active={[i]}
        revealed={i + (t > 0.8 ? 1 : 0)}
      />
      <AlphabetRows cipherAlpha={trace.cipherAlpha} y={230} highlight={col} />
      <Arrow
        x1={colX(col) + 14}
        y1={dec ? 306 : 282}
        x2={colX(col) + 14}
        y2={dec ? 306 - 24 * go : 282 + 24 * go}
        color={C.red}
        width={3}
        opacity={go}
      />
      <text x={500} y={445} textAnchor="middle" className="display" fontSize={26} fill={C.ink} opacity={appear(t, 0.4, 0.7)}>
        {steps[i].ch} → {steps[i].out}
      </text>
    </g>
  );
}
