import { Block } from "../../components/Block";
import { C, seg, lerp, easeOut } from "../../scenes/util";

// Scene 1: letters map to 0..25 (A=0 .. Z=25), pad with X if needed,
// and group into n-element column vectors.
export default function SceneHillNums({ trace, p }) {
  const { chars, n } = trace;
  const total = chars.length;

  if (total === 0) {
    return (
      <text x={500} y={320} textAnchor="middle" className="mono" fontSize={26} fill={C.ink}>
        type letters A–Z to start
      </text>
    );
  }

  const blockCount = trace.blocks.length;
  const groupGap = 28;
  const cellGap = 10;
  const tileW = Math.min(
    116,
    (900 - (blockCount - 1) * groupGap - (total - blockCount) * cellGap) / total,
  );
  const tileH = 128;

  // Compute x for each letter, splitting into visual groups as `split` goes 0 -> 1
  const split = easeOut(seg(p, 0.72, 0.94));
  const rawTotalW = total * tileW + (total - 1) * cellGap;
  const groupedTotalW = rawTotalW + (blockCount - 1) * (groupGap - cellGap);
  const x0Raw = (1000 - rawTotalW) / 2;
  const x0Grouped = (1000 - groupedTotalW) / 2;
  const y0 = 215;

  const tileX = (i) => {
    const bIdx = Math.floor(i / n);
    const rawX = x0Raw + i * (tileW + cellGap);
    const grpX = x0Grouped + i * (tileW + cellGap) + bIdx * (groupGap - cellGap);
    return lerp(rawX, grpX, split);
  };

  return (
    <g>
      <text x={40} y={118} className="mono" fontSize={16} fill={C.ink} opacity={0.6}>
        A=0, B=1, …, Z=25 · grouped into {n}×1 vectors
        {trace.padCount > 0 ? ` · +${trace.padCount} pad X` : ""}
      </text>

      {/* Group brackets appear at the end */}
      {split > 0.05 &&
        trace.blocks.map((blk, bIdx) => {
          const left = tileX(bIdx * n) - 8;
          const right = tileX(bIdx * n + n - 1) + tileW + 8;
          const mid = (left + right) / 2;
          return (
            <g key={bIdx} opacity={split}>
              <path
                d={`M ${left} ${y0 + tileH + 22} L ${left} ${y0 + tileH + 34} L ${right} ${y0 + tileH + 34} L ${right} ${y0 + tileH + 22}`}
                fill="none"
                stroke={C.ink}
                strokeWidth={2.5}
              />
              <text
                x={mid}
                y={y0 + tileH + 64}
                textAnchor="middle"
                className="display"
                fontSize={18}
                fill={C.blue}
              >
                {trace.mode === "decrypt" ? `C${bIdx + 1}` : `P${bIdx + 1}`}
              </text>
              <text
                x={mid}
                y={y0 + tileH + 86}
                textAnchor="middle"
                className="mono"
                fontSize={14}
                fill={C.ink}
                opacity={0.75}
              >
                [{blk.vec.join(", ")}]ᵀ
              </text>
            </g>
          );
        })}

      {/* Letter tiles */}
      {chars.map((item, i) => {
        const x = tileX(i);
        const appear = easeOut(seg(p, (i / total) * 0.16, (i / total) * 0.16 + 0.12));
        const flipStart = 0.22 + (i / total) * 0.35;
        const flip = easeOut(seg(p, flipStart, flipStart + 0.22));
        const isPad = item.padded;
        const fill = isPad
          ? flip > 0.5
            ? C.red
            : C.yellowLight
          : flip > 0.5
            ? C.blueLight
            : C.card;

        return (
          <g key={i} opacity={appear} transform={`translate(0 ${(1 - appear) * 18})`}>
            <Block x={x} y={y0} w={tileW} h={tileH} fill={fill} shadow={5} />
            {isPad && (
              <text
                x={x + tileW / 2}
                y={y0 - 12}
                textAnchor="middle"
                className="mono"
                fontSize={13}
                fill={C.red}
              >
                pad
              </text>
            )}
            <text
              x={x + tileW / 2}
              y={lerp(y0 + tileH * 0.62, y0 + tileH * 0.4, flip)}
              textAnchor="middle"
              className="display"
              fontSize={lerp(Math.min(48, tileW * 0.52), Math.min(34, tileW * 0.38), flip)}
              fill={isPad && flip > 0.5 ? "#fff" : C.ink}
            >
              {item.ch}
            </text>
            <text
              x={x + tileW / 2}
              y={y0 + tileH * 0.8}
              textAnchor="middle"
              className="mono"
              fontSize={Math.min(26, tileW * 0.3)}
              fill={isPad && flip > 0.5 ? C.yellow : C.blue}
              opacity={flip}
            >
              {item.num}
            </text>
          </g>
        );
      })}
    </g>
  );
}
