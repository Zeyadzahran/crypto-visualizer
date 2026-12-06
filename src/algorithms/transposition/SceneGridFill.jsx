import { Note, Tile } from "../../components/parts";
import { C, appear, lerp, seg } from "../../scenes/util";
import { KeyHeader, Slots } from "./GridParts";
import { ROW_IN, layout } from "./layout";

// Scene: input letters fly from the top strip into the grid in `fillOrder`.
export default function SceneGridFill({ trace, p }) {
  if (!trace.cells || trace.cells.length === 0) return <Note>type letters A–Z to start</Note>;
  const L = layout(trace);
  const { cells, fillOrder } = trace;
  const n = fillOrder.length;
  const span = 0.85 / n;
  const k = Math.min(n - 1, Math.floor(seg(p, 0, 0.85) * n));
  const activeCol = trace.key && p < 0.86 ? cells[fillOrder[k]].c : -1;

  return (
    <g>
      <KeyHeader trace={trace} L={L} activeCol={trace.mode === "decrypt" ? activeCol : -1} />
      <Slots trace={trace} L={L} />
      {fillOrder.map((cellIdx, j) => {
        const cell = cells[cellIdx];
        const m = appear(p, j * span, j * span + Math.max(span, 0.08));
        const x = lerp(L.strip.x(j), L.cellX(cell.c) + 3, m);
        const y = lerp(ROW_IN, L.cellY(cell.r) + 3, m);
        const w = lerp(L.strip.w, L.cw - 6, m);
        const h = lerp(L.sh, L.ch - 6, m);
        return (
          <Tile
            key={j}
            x={x}
            y={y}
            w={w}
            h={h}
            ch={cell.ch}
            shadow={m > 0 && m < 1 ? 4 : 0}
            fill={cell.pad ? C.red : m >= 1 ? C.blueLight : C.card}
            color={cell.pad ? "#fff" : C.ink}
          />
        );
      })}
    </g>
  );
}
