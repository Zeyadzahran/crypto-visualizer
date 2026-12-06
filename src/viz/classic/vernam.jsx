import { C, appear, rowLayout, stepAt } from "../util";
import { Arrow, Hint, Note, Tile } from "../parts";

// Vernam scene 1: every letter (and key letter) becomes 5 bits.
export function SceneVernamBits({ trace, p }) {
  const { steps } = trace;
  if (steps.length === 0) return <Note>type letters A–Z to start</Note>;
  const { w, x } = rowLayout(steps.length, { x0: 110, width: 850, maxW: 64, gap: 8 });
  const h = Math.min(60, w * 1.1);
  const bitSize = Math.min(15, w * 0.27);
  return (
    <g>
      <Hint>A=0 … Z=25, written as 5 bits</Hint>
      {[
        { label: "text", y: 170, list: steps.map((s) => [s.ch, s.pBits]), fill: C.card, at: 0 },
        { label: "key", y: 330, list: steps.map((s) => [s.kch, s.kBits]), fill: C.blueLight, at: 0.4 },
      ].map((row) => (
        <g key={row.label}>
          <text x={40} y={row.y + h / 2 + 5} className="mono" fontSize={14} fill={C.ink} opacity={0.6}>
            {row.label}
          </text>
          {row.list.map(([ch, bits], i) => {
            const show = appear(p, row.at + (i / steps.length) * 0.3, row.at + 0.08 + (i / steps.length) * 0.3);
            return (
              <g key={i} opacity={show}>
                <Tile x={x(i)} y={row.y} w={w} h={h} ch={ch} fill={row.fill} />
                <text x={x(i) + w / 2} y={row.y + h + 26} textAnchor="middle" className="mono" fontSize={bitSize} fill={C.blue}>
                  {bits}
                </text>
              </g>
            );
          })}
        </g>
      ))}
      {trace.keyRepeats && (
        <text x={500} y={500} textAnchor="middle" className="mono" fontSize={15} fill={C.red} opacity={appear(p, 0.8, 0.9)}>
          key is shorter than the message, so it repeats — a true one-time pad needs a key as long as the message
        </text>
      )}
    </g>
  );
}

const XOR_ROWS = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];

// Vernam scene 2: XOR the bits, one letter at a time.
export function SceneVernamXor({ trace, p }) {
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

// Vernam scene 3: XOR the ciphertext with the same key again → the message comes back.
export function SceneVernamUndo({ trace, p }) {
  const { steps } = trace;
  if (steps.length === 0) return <Note>type letters A–Z to start</Note>;
  const { w, x } = rowLayout(steps.length, { x0: 110, width: 850, maxW: 64, gap: 8 });
  const bitSize = Math.min(15, w * 0.27);
  return (
    <g>
      <Hint>decrypting is the same XOR with the same key: (P ⊕ K) ⊕ K = P</Hint>
      {[
        { label: "cipher", y: 170, get: (s) => s.cBits, at: 0 },
        { label: "⊕ key", y: 240, get: (s) => s.kBits, at: 0.15 },
      ].map((row) => (
        <g key={row.label} opacity={appear(p, row.at, row.at + 0.12)}>
          <text x={40} y={row.y} className="mono" fontSize={14} fill={C.ink} opacity={0.6}>
            {row.label}
          </text>
          {steps.map((s, i) => (
            <text key={i} x={x(i) + w / 2} y={row.y} textAnchor="middle" className="mono" fontSize={bitSize} fill={C.blue}>
              {row.get(s)}
            </text>
          ))}
        </g>
      ))}
      {steps.map((s, i) => {
        const show = appear(p, 0.35 + (i / steps.length) * 0.4, 0.43 + (i / steps.length) * 0.4);
        return (
          <g key={i} opacity={show}>
            <Arrow x1={x(i) + w / 2} y1={256} x2={x(i) + w / 2} y2={300} color={C.red} width={2} />
            <Tile x={x(i)} y={310} w={w} h={Math.min(70, w * 1.15)} ch={s.ch} fill={C.yellow} />
          </g>
        );
      })}
      <text x={500} y={470} textAnchor="middle" className="display" fontSize={28} fill={C.ink} opacity={appear(p, 0.85, 0.95)}>
        same key, same operation — the message is back.
      </text>
    </g>
  );
}
