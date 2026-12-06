import { ALPHABET } from "../../crypto/mod26";
import { C, appear, stepAt } from "../util";
import { Arrow, Hint, Note, ProgressRows, Tile } from "../parts";

// Affine scene 1: the key (a, b), why a needs an inverse, and the full
// 26-letter substitution the key produces.
export function SceneAffineKey({ trace, p }) {
  const { a, b, aInv, mapping } = trace;
  const dec = trace.mode === "decrypt";
  const cw = 33;
  const x0 = 500 - (26 * cw) / 2;

  return (
    <g>
      <Hint>each letter is a number x (A=0 … Z=25)</Hint>
      <g opacity={appear(p, 0, 0.15)}>
        <text x={500} y={180} textAnchor="middle" className="display" fontSize={34} fill={C.ink}>
          {dec ? "D(y) = a⁻¹ · (y − b) mod 26" : "E(x) = (a · x + b) mod 26"}
        </text>
        <text x={500} y={222} textAnchor="middle" className="mono" fontSize={22} fill={C.blue}>
          {dec ? `D(y) = ${aInv} · (y − ${b}) mod 26` : `E(x) = (${a} · x + ${b}) mod 26`}
        </text>
      </g>
      <g opacity={appear(p, 0.15, 0.3)}>
        <text x={500} y={272} textAnchor="middle" className="mono" fontSize={17} fill={C.ink} opacity={0.75}>
          gcd({a}, 26) = 1 ✓ so a has an inverse: a⁻¹ = {aInv} (because {a} × {aInv} = {a * aInv} ≡ 1 mod 26)
        </text>
      </g>

      {[...ALPHABET].map((ch, i) => {
        const show = appear(p, 0.35 + (i / 26) * 0.5, 0.42 + (i / 26) * 0.5);
        return (
          <g key={ch}>
            <Tile x={x0 + i * cw} y={330} w={cw - 4} h={54} ch={ch} sub={i} shadow={0} size={18} opacity={appear(p, 0.3, 0.4)} />
            <Tile
              x={x0 + i * cw}
              y={420}
              w={cw - 4}
              h={44}
              ch={mapping[i]}
              fill={C.yellow}
              shadow={0}
              size={18}
              opacity={show}
            />
            <Arrow x1={x0 + i * cw + 14} y1={388} x2={x0 + i * cw + 14} y2={414} width={1.5} opacity={show} />
          </g>
        );
      })}
      <text x={500} y={500} textAnchor="middle" className="mono" fontSize={15} fill={C.ink} opacity={appear(p, 0.85, 0.95) * 0.7}>
        the key turns the alphabet into a new one — every letter has exactly one partner
      </text>
    </g>
  );
}

// Affine scene 2: walk through the message letter by letter.
export function SceneAffineSteps({ trace, p }) {
  const { steps, a, b, aInv } = trace;
  if (steps.length === 0) return <Note>type letters A–Z to start</Note>;
  const dec = trace.mode === "decrypt";
  const { i, t } = stepAt(p, steps.length);
  const s = steps[i];

  const boxes = [
    { w: 84, label: dec ? "cipher" : "letter", text: s.ch, big: true },
    { w: 120, label: dec ? "y" : "x", text: String(s.x) },
    { w: 250, label: "apply key", text: dec ? `${aInv}·(${s.x}−${b}) = ${s.raw}` : `${a}·${s.x}+${b} = ${s.raw}` },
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
