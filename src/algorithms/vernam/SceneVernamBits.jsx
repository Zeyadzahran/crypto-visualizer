import { Hint, Note, Tile } from "../../components/parts";
import { C, appear, rowLayout } from "../../scenes/util";

// Vernam scene 1: every letter (and key letter) becomes 5 bits.
export default function SceneVernamBits({ trace, p }) {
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
