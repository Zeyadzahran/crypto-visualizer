import { C } from "../../scenes/util";

// Column number + when it is read, above each column (row transposition only).
export function KeyHeader({ trace, L, activeCol = -1 }) {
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
export function Slots({ trace, L }) {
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
