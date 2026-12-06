import { Hint, Note, Tile } from "../../components/parts";
import { C, appear, rowLayout } from "../../scenes/util";

// Playfair scene 2: split the message into letter pairs.
export default function ScenePfPairs({ trace, p }) {
  const { pairs } = trace;
  if (pairs.length === 0) return <Note>type letters A–Z to start</Note>;
  const dec = trace.mode === "decrypt";
  const letters = [...trace.input];
  const top = rowLayout(letters.length, { maxW: 56, gap: 6 });
  const pairGap = 22;
  const pw = Math.min(56, (900 - (pairs.length - 1) * pairGap) / (pairs.length * 2));
  const total = pairs.length * 2 * pw + (pairs.length - 1) * pairGap;
  const px = (k) => 500 - total / 2 + k * (2 * pw + pairGap);
  const fillers = pairs.filter((pr) => pr.padded).length;

  return (
    <g>
      <Hint>
        {dec
          ? "ciphertext is read two letters at a time"
          : "pairs of two · double letter → put X between (Q if it is X) · odd length → add X"}
      </Hint>
      {letters.map((ch, i) => (
        <Tile key={i} x={top.x(i)} y={170} w={top.w} h={top.w * 1.1} ch={ch} fill={C.grey} opacity={appear(p, 0, 0.12)} />
      ))}
      {pairs.map((pr, k) => {
        const show = appear(p, 0.2 + (k / pairs.length) * 0.6, 0.3 + (k / pairs.length) * 0.6);
        const x = px(k);
        return (
          <g key={k} opacity={show} transform={`translate(0 ${(1 - show) * -30})`}>
            <Tile x={x} y={320} w={pw} h={pw * 1.2} ch={pr.a} fill={C.blueLight} />
            <Tile
              x={x + pw}
              y={320}
              w={pw}
              h={pw * 1.2}
              ch={pr.b}
              fill={pr.padded ? C.red : C.blueLight}
              color={pr.padded ? "#fff" : C.ink}
            />
            <path
              d={`M ${x} ${330 + pw * 1.2} L ${x} ${340 + pw * 1.2} L ${x + 2 * pw} ${340 + pw * 1.2} L ${x + 2 * pw} ${330 + pw * 1.2}`}
              fill="none"
              stroke={C.ink}
              strokeWidth={2}
            />
          </g>
        );
      })}
      {fillers > 0 && (
        <text x={500} y={480} textAnchor="middle" className="mono" fontSize={16} fill={C.red} opacity={appear(p, 0.85, 0.95)}>
          {fillers} filler letter{fillers > 1 ? "s" : ""} added (red)
        </text>
      )}
    </g>
  );
}
