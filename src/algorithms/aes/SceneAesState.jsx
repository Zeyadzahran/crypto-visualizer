import { hex2 } from "./aes";
import { C, appear, lerp, rowLayout } from "../../scenes/util";
import { Hint, Tile } from "../../components/parts";
import { COL_FILLS } from "./colors";

// ---------- 1. input bytes → state ----------

export default function SceneAesState({ trace, p }) {
  const dec = trace.mode === "decrypt";
  const row = rowLayout(16, { maxW: 50, gap: 5 });
  const cell = 62;
  const gx = 500 - 2 * cell;
  const gy = 250;
  return (
    <g>
      <Hint>
        {dec ? "32 hex digits → 16 bytes" : "each character → 1 byte (short text is padded with 00)"} · bytes fill the 4×4 state column by column
      </Hint>
      {trace.input.map((b, k) => {
        const m = appear(p, 0.25 + k * 0.035, 0.35 + k * 0.035);
        const x = lerp(row.x(k), gx + Math.floor(k / 4) * cell + 4, m);
        const y = lerp(150, gy + (k % 4) * cell + 4, m);
        const w = lerp(row.w, cell - 8, m);
        const ch = !dec ? trace.inputText[k] : null;
        return (
          <g key={k} opacity={appear(p, k * 0.012, 0.1 + k * 0.012)}>
            {ch && (
              <text x={row.x(k) + row.w / 2} y={138} textAnchor="middle" className="mono" fontSize={14} fill={C.ink} opacity={0.6 * (1 - m)}>
                {ch === " " ? "␣" : ch}
              </text>
            )}
            <Tile x={x} y={y} w={w} h={w} ch={hex2(b)} fill={COL_FILLS[Math.floor(k / 4)]} shadow={m > 0 && m < 1 ? 3 : 0} />
          </g>
        );
      })}
      {[0, 1, 2, 3].map((c) => (
        <text key={c} x={gx + c * cell + cell / 2} y={gy + 4 * cell + 26} textAnchor="middle" className="mono" fontSize={13} fill={C.ink} opacity={appear(p, 0.85, 0.95) * 0.6}>
          col {c}
        </text>
      ))}
    </g>
  );
}
