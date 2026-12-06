import { C, lerp, seg, appear, rowLayout } from "../util";
import { Hint, Note, Tile } from "../parts";

// Shared scenes for Rail Fence and Row Transposition. The trace describes a grid
// (`cells` with r, c, ch), the order letters go in (`fillOrder`) and the order
// they come out (`readOrder`). Rail fence also draws its zigzag; row transposition
// draws the column numbers and their read order above the columns.

const ROW_IN = 96;
const ROW_OUT = 520;

function layout(trace) {
  const { rows, cols } = trace;
  const top = trace.key ? 210 : 175;
  // rail fence leaves room on the left for the "rail N" labels
  const left = trace.zigzag ? 130 : 50;
  const width = trace.zigzag ? 820 : 900;
  const cw = Math.min(70, width / cols);
  const ch = Math.min(64, (ROW_OUT - 40 - top) / rows, cw * 1.1);
  const x0 = left + (width - cols * cw) / 2;
  const cellX = (c) => x0 + c * cw;
  const cellY = (r) => top + r * ch;
  const n = trace.cells.length;
  const strip = rowLayout(n, { maxW: 46, gap: 5 });
  return { cw, ch, cellX, cellY, top, strip, sh: Math.min(46, strip.w * 1.1) };
}

// Column number + when it is read, above each column (row transposition only).
function KeyHeader({ trace, L, activeCol = -1 }) {
  if (!trace.key) return null;
  return (
    <g>
      {trace.rank.map((rank, c) => (
        <g key={c}>
          <rect
            x={L.cellX(c) + 2}
            y={L.top - 58}
            width={L.cw - 4}
            height={50}
            fill={c === activeCol ? C.red : C.ink}
            stroke={C.ink}
            strokeWidth={2}
          />
          <text x={L.cellX(c) + L.cw / 2} y={L.top - 36} textAnchor="middle" className="display" fontSize={Math.min(20, L.cw * 0.4)} fill={C.yellow}>
            {c + 1}
          </text>
          <text x={L.cellX(c) + L.cw / 2} y={L.top - 16} textAnchor="middle" className="mono" fontSize={Math.min(14, L.cw * 0.3)} fill="#fff">
            read #{rank}
          </text>
        </g>
      ))}
    </g>
  );
}

// Empty slots (and the zigzag line for rail fence).
function Slots({ trace, L }) {
  const { cells } = trace;
  const centre = (cell) => [L.cellX(cell.c) + L.cw / 2, L.cellY(cell.r) + L.ch / 2];
  return (
    <g>
      {!trace.zigzag &&
        cells.map((cell, i) => (
          <rect key={i} x={L.cellX(cell.c) + 2} y={L.cellY(cell.r) + 2} width={L.cw - 4} height={L.ch - 4} fill={C.faint} stroke={C.ink} strokeWidth={1} opacity={0.6} />
        ))}
      {trace.zigzag && (
        <>
          {Array.from({ length: trace.rows }, (_, r) => (
            <g key={r}>
              <line x1={L.cellX(0)} y1={L.cellY(r) + L.ch / 2} x2={L.cellX(trace.cols)} y2={L.cellY(r) + L.ch / 2} stroke={C.ink} strokeWidth={1} opacity={0.18} />
              <text x={L.cellX(0) - 12} y={L.cellY(r) + L.ch / 2 + 5} textAnchor="end" className="mono" fontSize={13} fill={C.ink} opacity={0.6}>
                rail {r + 1}
              </text>
            </g>
          ))}
          <polyline
            points={cells.map((cell) => centre(cell).join(",")).join(" ")}
            fill="none"
            stroke={C.blue}
            strokeWidth={2}
            strokeDasharray="6 5"
            opacity={0.45}
          />
          {cells.map((cell, i) => (
            <rect key={i} x={L.cellX(cell.c) + 3} y={L.cellY(cell.r) + 3} width={L.cw - 6} height={L.ch - 6} fill={C.card} stroke={C.ink} strokeWidth={1} opacity={0.7} />
          ))}
        </>
      )}
    </g>
  );
}

// Scene: input letters fly from the top strip into the grid in `fillOrder`.
export function SceneGridFill({ trace, p }) {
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

// Scene: letters leave the grid in `readOrder` and line up at the bottom.
export function SceneGridRead({ trace, p }) {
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
