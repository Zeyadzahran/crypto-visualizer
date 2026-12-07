import { Arrow, Hint, Note, Tile } from "../../components/parts";
import { C, appear, rowLayout } from "../../scenes/util";

// Vernam scene 3: XOR the ciphertext with the same key again → the message comes back.
export default function SceneVernamUndo({ trace, p }) {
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
