import { Hint, Note, Tile } from "../../components/parts";
import { C, appear, rowLayout, stepAt } from "../../scenes/util";

const XOR_ROWS = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];

// Vernam scene 2: XOR the bits, one letter at a time.
export default function SceneVernamXor({ trace, p }) {
  const { steps } = trace;
  if (steps.length === 0) return <Note>type letters A–Z to start</Note>;
  const { i, t } = stepAt(p, steps.length);
  const s = steps[i];
  const cell = 62;
  const gx = 250;
  const bitAt = (k) => appear(t, 0.15 + k * 0.13, 0.25 + k * 0.13);
  const curBit = Math.min(4, Math.max(0, Math.floor((t - 0.15) / 0.13)));
  const rows = [
    { label: `${s.ch} =`, bits: s.pBits, fill: C.card },
    { label: `${s.kch} =`, bits: s.kBits, fill: C.blueLight },
    { label: "⊕ =", bits: s.cBits, fill: C.yellow, out: true },
  ];
  const { w, x } = rowLayout(steps.length, { maxW: 54, gap: 6 });

  return (
    <g>
      <Hint>XOR: same bits → 0, different bits → 1</Hint>
      {rows.map((row, r) => (
        <g key={r}>
          <text x={gx - 16} y={160 + r * (cell + 12) + 40} textAnchor="end" className="display" fontSize={26} fill={C.ink}>
            {row.label}
          </text>
          {[...row.bits].map((b, k) => (
            <Tile
              key={k}
              x={gx + k * (cell + 8)}
              y={160 + r * (cell + 12)}
              w={cell}
              h={cell}
              ch={b}
              fill={row.out ? C.yellow : row.fill}
              opacity={row.out ? bitAt(k) : 1}
            />
          ))}
        </g>
      ))}
      {t > 0.15 && t < 0.85 && (
        <rect
          x={gx + curBit * (cell + 8) - 6}
          y={150}
          width={cell + 12}
          height={3 * (cell + 12) + 8}
          fill="none"
          stroke={C.red}
          strokeWidth={3}
        />
      )}
      <text x={gx + 5 * (cell + 8) + 20} y={160 + 2 * (cell + 12) + 40} className="mono" fontSize={20} fill={C.blue} opacity={appear(t, 0.8, 0.9)}>
        = {s.c}
      </text>

      {/* XOR truth table, current bit pair highlighted */}
      <g transform="translate(760 160)">
        {XOR_ROWS.map(([a, b], r) => {
          const on = t > 0.15 && t < 0.85 && Number(s.pBits[curBit]) === a && Number(s.kBits[curBit]) === b;
          return (
            <g key={r}>
              <rect x={0} y={r * 40} width={170} height={34} fill={on ? C.yellow : C.card} stroke={C.ink} strokeWidth={2} />
              <text x={85} y={r * 40 + 23} textAnchor="middle" className="mono" fontSize={17} fill={C.ink}>
                {a} ⊕ {b} = {a ^ b}
              </text>
            </g>
          );
        })}
      </g>

      {steps.map((st, k) => (
        <g key={k} opacity={k < i || (k === i && t > 0.9) ? 1 : 0.15}>
          <Tile x={x(k)} y={430} w={w} h={36} ch={st.ch} shadow={0} size={18} fill={k === i ? C.yellow : C.card} />
          <text x={x(k) + w / 2} y={490} textAnchor="middle" className="mono" fontSize={Math.min(13, w * 0.25)} fill={C.blue}>
            {st.cBits}
          </text>
        </g>
      ))}
    </g>
  );
}
