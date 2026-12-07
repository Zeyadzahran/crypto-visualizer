import { ALPHABET } from "../mod26";
import { Block } from "../../components/Block";
import { C, seg, lerp, easeOut } from "../../scenes/util";

// Scene 4: Take every raw dot-product sum, reduce mod 26, and map to A..Z
// with an illuminated 26-letter alphabet tape at the bottom.
export default function SceneHillMod({ trace, p }) {
  if (!trace.canRun || trace.blocks.length === 0) {
    return (
      <text x={500} y={320} textAnchor="middle" className="mono" fontSize={24} fill={C.ink}>
        {trace.canRun ? "no values to reduce" : "key is not invertible mod 26"}
      </text>
    );
  }

  const items = trace.blocks.flatMap((blk) => blk.rows);
  const total = items.length;
  const gap = 12;
  const colW = Math.min(126, (920 - (total - 1) * gap) / total);
  const totalW = total * colW + (total - 1) * gap;
  const x0 = (1000 - totalW) / 2;

  const activeLetters = new Set();
  items.forEach((it, i) => {
    const revealAt = 0.48 + (i / total) * 0.34;
    if (p >= revealAt) activeLetters.add(it.modVal);
  });

  return (
    <g>
      <text x={40} y={114} className="mono" fontSize={16} fill={C.ink} opacity={0.6}>
        subtract multiples of 26 → remainder 0–25 → alphabet letter
      </text>

      {items.map((it, i) => {
        const x = x0 + i * (colW + gap);
        const topA = easeOut(seg(p, (i / total) * 0.14, (i / total) * 0.14 + 0.14));
        const subA = easeOut(seg(p, 0.22 + (i / total) * 0.18, 0.36 + (i / total) * 0.18));
        const remA = easeOut(seg(p, 0.44 + (i / total) * 0.24, 0.62 + (i / total) * 0.24));
        const flip = easeOut(seg(p, 0.68 + (i / total) * 0.16, 0.84 + (i / total) * 0.16));

        return (
          <g key={i}>
            {/* Raw sum */}
            <g opacity={topA}>
              <Block x={x} y={144} w={colW} h={58} fill={C.card} shadow={4} />
              <text
                x={x + colW / 2}
                y={181}
                textAnchor="middle"
                className="mono"
                fontSize={Math.min(24, colW * 0.3)}
                fill={C.ink}
              >
                {it.rawSum}
              </text>
            </g>

            {/* Subtract q*26 */}
            <g opacity={subA}>
              <line
                x1={x + colW / 2}
                y1={206}
                x2={x + colW / 2}
                y2={232}
                stroke={C.ink}
                strokeWidth={2}
              />
              <rect
                x={x + 4}
                y={232}
                width={colW - 8}
                height={34}
                fill={C.red}
                stroke={C.ink}
                strokeWidth={2}
              />
              <text
                x={x + colW / 2}
                y={254}
                textAnchor="middle"
                className="mono"
                fontSize={Math.min(14, colW * 0.16)}
                fill="#fff"
              >
                −{it.quotient}×26
              </text>
              <line
                x1={x + colW / 2}
                y1={266}
                x2={x + colW / 2}
                y2={294}
                stroke={C.ink}
                strokeWidth={2}
              />
            </g>

            {/* Mod 26 result -> flips to letter */}
            <g opacity={remA} transform={`translate(0 ${(1 - remA) * 14})`}>
              <Block x={x} y={296} w={colW} h={108} fill={C.yellow} shadow={4} />
              <text
                x={x + colW / 2}
                y={lerp(362, 336, flip)}
                textAnchor="middle"
                className="mono"
                fontSize={lerp(Math.min(28, colW * 0.34), Math.min(18, colW * 0.22), flip)}
                fill={C.blue}
              >
                {it.modVal}
              </text>
              <text
                x={x + colW / 2}
                y={386}
                textAnchor="middle"
                className="display"
                fontSize={Math.min(40, colW * 0.45)}
                fill={C.ink}
                opacity={flip}
              >
                {it.outChar}
              </text>
            </g>
          </g>
        );
      })}

      {/* 26-letter alphabet tape at the bottom */}
      <g>
        {Array.from(ALPHABET, (ch, idx) => {
          const cellW = 34;
          const tx = 58 + idx * cellW;
          const hit = activeLetters.has(idx);
          return (
            <g key={ch}>
              <rect
                x={tx}
                y={474}
                width={cellW - 3}
                height={52}
                fill={hit ? C.yellow : C.card}
                stroke={hit ? C.ink : C.grey}
                strokeWidth={hit ? 2.5 : 1.5}
              />
              <text
                x={tx + (cellW - 3) / 2}
                y={496}
                textAnchor="middle"
                className="display"
                fontSize={16}
                fill={hit ? C.red : C.ink}
              >
                {ch}
              </text>
              <text
                x={tx + (cellW - 3) / 2}
                y={516}
                textAnchor="middle"
                className="mono"
                fontSize={11}
                fill={C.ink}
                opacity={hit ? 1 : 0.45}
              >
                {idx}
              </text>
            </g>
          );
        })}
      </g>
    </g>
  );
}
