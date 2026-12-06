import { Block } from "./Block";
import { C, rowLayout } from "./util";

// Shared building blocks for the classical cipher scenes (1000 × 600 viewBox).

// A letter tile: big letter, optional small line underneath (number, bits…).
// Longer text (hex bytes, numbers) shrinks to fit unless `size` is given.
export function Tile({ x, y, w, h, ch, sub, fill = C.card, color = C.ink, subColor = C.blue, shadow = 4, opacity = 1, size }) {
  const len = String(ch).length;
  const fs = size ?? Math.min(h * (sub == null ? 0.55 : 0.42), w * 0.62, (w * 1.5) / Math.max(1, len));
  return (
    <g opacity={opacity}>
      <Block x={x} y={y} w={w} h={h} fill={fill} shadow={shadow} sw={2} />
      <text
        x={x + w / 2}
        y={sub == null ? y + h / 2 + fs * 0.36 : y + h * 0.46}
        textAnchor="middle"
        className="display"
        fontSize={fs}
        fill={color}
      >
        {ch}
      </text>
      {sub != null && (
        <text x={x + w / 2} y={y + h * 0.82} textAnchor="middle" className="mono" fontSize={Math.min(15, w * 0.3)} fill={subColor}>
          {sub}
        </text>
      )}
    </g>
  );
}

// Small caption line under the scene title.
export function Hint({ children, y = 112, x = 40, opacity = 0.65 }) {
  return (
    <text x={x} y={y} className="mono" fontSize={16} fill={C.ink} opacity={opacity}>
      {children}
    </text>
  );
}

// Big centred message for empty input or a bad key.
export function Note({ children }) {
  return (
    <text x={500} y={320} textAnchor="middle" className="mono" fontSize={24} fill={C.ink}>
      {children}
    </text>
  );
}

// Input row on top and output row at the bottom for letter-by-letter scenes.
// `active` = input indices being worked on now; `revealed` = how many output tiles to show.
export function ProgressRows({ inTokens, outTokens, active = [], revealed = 0, yIn = 96, yOut = 520, x0 = 50, width = 900, maxW = 46 }) {
  const n = Math.max(inTokens.length, outTokens.length);
  const { w, x } = rowLayout(n, { width, x0, maxW, gap: 6 });
  const h = Math.min(46, w * 1.1);
  return (
    <g>
      {inTokens.map((ch, i) => {
        const on = active.includes(i);
        return (
          <Tile
            key={`in${i}`}
            x={x(i)}
            y={yIn}
            w={w}
            h={h}
            ch={ch}
            shadow={on ? 3 : 0}
            fill={on ? C.yellow : C.card}
            opacity={on ? 1 : 0.55}
          />
        );
      })}
      {outTokens.map((ch, i) => (
        <Tile key={`out${i}`} x={x(i)} y={yOut} w={w} h={h} ch={ch} fill={C.yellow} shadow={3} opacity={i < revealed ? 1 : 0} />
      ))}
      {outTokens.map((_, i) =>
        i < revealed ? null : (
          <rect key={`slot${i}`} x={x(i)} y={yOut} width={w} height={h} fill="none" stroke={C.ink} strokeDasharray="4 4" opacity={0.3} />
        ),
      )}
    </g>
  );
}

// Arrow from (x1,y1) to (x2,y2) with a small triangle head.
export function Arrow({ x1, y1, x2, y2, color = C.ink, width = 2.5, opacity = 1 }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const s = 9;
  const hx = (d) => x2 - s * Math.cos(a + d);
  const hy = (d) => y2 - s * Math.sin(a + d);
  return (
    <g opacity={opacity}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} />
      <polygon points={`${x2},${y2} ${hx(0.45)},${hy(0.45)} ${hx(-0.45)},${hy(-0.45)}`} fill={color} />
    </g>
  );
}
