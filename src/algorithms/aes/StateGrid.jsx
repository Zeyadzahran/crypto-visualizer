import { hex2 } from "./aes";
import { C } from "../../scenes/util";

// The AES state is 16 bytes in column order: byte k → row k % 4, column ⌊k / 4⌋.

// 4×4 grid of hex bytes. `fill(k)` and `mark(k)` let scenes colour or outline cells.
export default function StateGrid({ x, y, bytes, cell = 56, fill, mark, label, opacity = 1 }) {
  return (
    <g opacity={opacity}>
      {label && (
        <text x={x + 2 * cell} y={y - 12} textAnchor="middle" className="mono" fontSize={14} fill={C.ink} opacity={0.7}>
          {label}
        </text>
      )}
      {bytes.map((b, k) => {
        const cx = x + Math.floor(k / 4) * cell;
        const cy = y + (k % 4) * cell;
        const marked = mark?.(k);
        return (
          <g key={k}>
            <rect
              x={cx}
              y={cy}
              width={cell}
              height={cell}
              fill={fill?.(k) ?? C.card}
              stroke={C.ink}
              strokeWidth={marked ? 3.5 : 1.5}
            />
            {marked && <rect x={cx + 3} y={cy + 3} width={cell - 6} height={cell - 6} fill="none" stroke={C.red} strokeWidth={2.5} />}
            <text x={cx + cell / 2} y={cy + cell / 2 + cell * 0.13} textAnchor="middle" className="mono" fontSize={cell * 0.36} fill={C.ink}>
              {hex2(b)}
            </text>
          </g>
        );
      })}
    </g>
  );
}
