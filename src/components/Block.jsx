import { C } from "../scenes/util";

// A box with a thick outline and a hard offset shadow.
export function Block({ x, y, w, h, fill = C.card, shadow = 5, stroke = C.ink, sw = 2.5, opacity = 1 }) {
  return (
    <g opacity={opacity}>
      {shadow > 0 && <rect x={x + shadow} y={y + shadow} width={w} height={h} fill={C.ink} />}
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke={stroke} strokeWidth={sw} />
    </g>
  );
}
