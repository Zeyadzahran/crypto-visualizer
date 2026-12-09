import { Arrow, Note, ProgressRows, Tile } from "../../components/parts";
import { C, appear, stepAt } from "../../scenes/util";

// Affine / Caesar scene 2: walk through the message letter by letter.
export default function SceneAffineSteps({ trace, p }) {
  const { steps, a, b, aInv } = trace;
  if (steps.length === 0) return <Note>type letters A–Z to start</Note>;
  const dec = trace.mode === "decrypt";
  const { i, t } = stepAt(p, steps.length);
  const s = steps[i];
  let applyText;
  if (trace.caesar) applyText = dec ? `${s.x}−${b} = ${s.raw}` : `${s.x}+${b} = ${s.raw}`;
  else applyText = dec ? `${aInv}·(${s.x}−${b}) = ${s.raw}` : `${a}·${s.x}+${b} = ${s.raw}`;

  const boxes = [
    { w: 84, label: dec ? "cipher" : "letter", text: s.ch, big: true },
    { w: 120, label: dec ? "c" : "p", text: String(s.x) },
    { w: 250, label: "apply key", text: applyText },
    { w: 210, label: "mod 26", text: `${s.raw} mod 26 = ${s.y}` },
    { w: 84, label: dec ? "plain" : "cipher", text: s.out, big: true, hot: true },
  ];
  const gap = 34;
  const total = boxes.reduce((sum, bx) => sum + bx.w, 0) + gap * (boxes.length - 1);
  let x = 500 - total / 2;

  return (
    <g>
      <ProgressRows
        inTokens={[...trace.input]}
        outTokens={steps.map((st) => st.out)}
        active={[i]}
        revealed={i + (t > 0.85 ? 1 : 0)}
      />
      {boxes.map((bx, k) => {
        const bx0 = x;
        x += bx.w + gap;
        const show = appear(t, k * 0.16, k * 0.16 + 0.12);
        return (
          <g key={k} opacity={show}>
            <text x={bx0 + bx.w / 2} y={262} textAnchor="middle" className="mono" fontSize={14} fill={C.ink} opacity={0.6}>
              {bx.label}
            </text>
            <Tile
              x={bx0}
              y={276}
              w={bx.w}
              h={84}
              ch={bx.text}
              fill={bx.hot ? C.yellow : bx.big ? C.blueLight : C.card}
              size={bx.big ? 44 : 20}
            />
            {k < boxes.length - 1 && <Arrow x1={bx0 + bx.w + 6} y1={318} x2={bx0 + bx.w + gap - 6} y2={318} color={C.red} />}
          </g>
        );
      })}
    </g>
  );
}
