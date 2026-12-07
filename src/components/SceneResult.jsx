import { Arrow, Hint, Note, Tile } from "./parts";
import { C, appear, rowLayout } from "../scenes/util";

// Last scene for every classical cipher: input row → output row, then the
// full text. Uses `trace.resultIn` when the input was changed first (e.g. padding).
export default function SceneResult({ trace, p }) {
  const inTokens = [...(trace.resultIn ?? trace.input)];
  const outTokens = [...trace.output];
  if (outTokens.length === 0) return <Note>type a message to start</Note>;

  const n = Math.max(inTokens.length, outTokens.length);
  const { w, x } = rowLayout(n, { maxW: 64, gap: 8 });
  const h = Math.min(70, w * 1.15);
  const dec = trace.mode === "decrypt";
  const step = 0.45 / n;

  return (
    <g>
      <Hint>{dec ? "ciphertext in, plaintext out" : "plaintext in, ciphertext out"}</Hint>
      {inTokens.map((ch, i) => (
        <Tile key={`i${i}`} x={x(i)} y={160} w={w} h={h} ch={ch} fill={C.grey} opacity={appear(p, 0, 0.12)} />
      ))}
      <Arrow x1={500} y1={250} x2={500} y2={300} color={C.red} width={3} opacity={appear(p, 0.1, 0.2)} />
      {outTokens.map((ch, i) => (
        <Tile
          key={`o${i}`}
          x={x(i)}
          y={320}
          w={w}
          h={h}
          ch={ch}
          fill={C.yellow}
          opacity={appear(p, 0.2 + i * step, 0.3 + i * step)}
        />
      ))}
      <g opacity={appear(p, 0.75, 0.9)}>
        <text x={500} y={470} textAnchor="middle" className="display" fontSize={30} fill={C.ink}>
          {outTokens.length} letters {dec ? "decrypted." : "encrypted."}
        </text>
        <text x={500} y={506} textAnchor="middle" className="mono" fontSize={17} fill={C.ink} opacity={0.7}>
          {inTokens.join("")} → {trace.output}
        </text>
      </g>
    </g>
  );
}
