import { Hint, Note, Tile } from "../../components/parts";
import { C, appear, lerp, seg } from "../../scenes/util";
import { KeyHeader, Slots } from "./GridParts";
import { ROW_OUT, layout } from "./layout";

// Scene: letters leave the grid in `readOrder` and line up at the bottom.
export default function SceneGridRead({ trace, p }) {
  if (!trace.cells || trace.cells.length === 0) return <Note>type letters A–Z to start</Note>;
  const L = layout(trace);
  const { cells, readOrder } = trace;
  const n = readOrder.length;
  const span = 0.85 / n;
  const k = Math.min(n - 1, Math.floor(seg(p, 0, 0.85) * n));
  const activeCol = trace.key && p < 0.86 ? cells[readOrder[k]].c : -1;

  return (
    <g>
      <KeyHeader trace={trace} L={L} activeCol={trace.mode === "decrypt" ? -1 : activeCol} />
      {trace.key && trace.mode !== "decrypt" && (
        <Hint y={120}>
          key {[...trace.key].join(" ")} → read column {trace.key[0]} first, then {trace.key[1]}, and so on
        </Hint>
      )}
      <Slots trace={trace} L={L} />
      {readOrder.map((cellIdx, j) => {
        const cell = cells[cellIdx];
        const m = appear(p, j * span, j * span + Math.max(span, 0.08));
        const x = lerp(L.cellX(cell.c) + 3, L.strip.x(j), m);
        const y = lerp(L.cellY(cell.r) + 3, ROW_OUT, m);
        const w = lerp(L.cw - 6, L.strip.w, m);
        const h = lerp(L.ch - 6, L.sh, m);
        return (
          <Tile
            key={j}
            x={x}
            y={y}
            w={w}
            h={h}
            ch={cell.ch}
            shadow={m > 0 && m < 1 ? 4 : 0}
            fill={cell.pad ? C.red : m > 0 ? C.yellow : C.blueLight}
            color={cell.pad ? "#fff" : C.ink}
          />
        );
      })}
    </g>
  );
}
