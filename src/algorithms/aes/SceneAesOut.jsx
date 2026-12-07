import { hex2 } from "./aes";
import { C, appear, lerp, rowLayout } from "../../scenes/util";
import { Hint, Tile } from "../../components/parts";

// ---------- 6. output ----------

export default function SceneAesOut({ trace, p }) {
  const dec = trace.mode === "decrypt";
  const cell = 62;
  const gx = 500 - 2 * cell;
  const row = rowLayout(16, { maxW: 50, gap: 5 });
  return (
    <g>
      <Hint>read the final state column by column</Hint>
      {trace.outputBytes.map((b, k) => {
        const m = appear(p, 0.1 + k * 0.03, 0.2 + k * 0.03);
        const x = lerp(gx + Math.floor(k / 4) * cell + 4, row.x(k), m);
        const y = lerp(130 + (k % 4) * cell + 4, 420, m);
        const w = lerp(cell - 8, row.w, m);
        return <Tile key={k} x={x} y={y} w={w} h={w} ch={hex2(b)} fill={C.yellow} shadow={m > 0 && m < 1 ? 3 : 0} />;
      })}
      <g opacity={appear(p, 0.75, 0.9)}>
        <text x={500} y={520} textAnchor="middle" className="display" fontSize={24} fill={C.ink}>
          {dec ? (trace.output === trace.outputHex ? "not printable text — shown as hex" : `“${trace.output}”`) : trace.outputHex}
        </text>
      </g>
    </g>
  );
}
