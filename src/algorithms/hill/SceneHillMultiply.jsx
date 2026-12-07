import { Block } from "../../components/Block";
import { C, seg, lerp, clamp, easeOut, easeInOut } from "../../scenes/util";
import { hillBlockStart, hillBlockDuration } from "./pacing";

const ROW_COLORS = [C.red, C.blue, "#8b3dff"];

// Scene 3: Animate matrix × vector multiplication block by block,
// highlighting each row of K as its dot product is built and summed.
export default function SceneHillMultiply({ trace, local }) {
  const { n, blocks, activeMatrix, canRun, mode } = trace;

  if (!canRun) {
    return (
      <g>
        <Block x={260} y={240} w={480} h={110} fill="#fee2e2" stroke={C.red} shadow={6} />
        <text x={500} y={290} textAnchor="middle" className="display" fontSize={26} fill={C.red}>
          KEY IS NOT INVERTIBLE
        </text>
        <text x={500} y={322} textAnchor="middle" className="mono" fontSize={15} fill={C.ink}>
          gcd(det(K), 26) must equal 1 to decrypt
        </text>
      </g>
    );
  }

  if (blocks.length === 0) {
    return (
      <text x={500} y={320} textAnchor="middle" className="mono" fontSize={24} fill={C.ink}>
        nothing to multiply
      </text>
    );
  }

  let b = 0;
  while (b < blocks.length - 1 && local >= hillBlockStart(b + 1)) b++;
  const u = clamp((local - hillBlockStart(b)) / hillBlockDuration(b));
  const blk = blocks[b];

  const intro = easeOut(seg(u, 0, 0.18));
  const rowSpan = 0.72 / n; // divide [0.18, 0.90] evenly across n rows

  // Left side: matrix K + column vector P
  const cell = n === 2 ? 70 : 58;
  const gap = 10;
  const matW = n * cell + (n - 1) * gap;
  const mx = 56;
  const my = 188;
  const vx = mx + matW + 58;

  // Determine which row is actively computing right now
  let activeRow = -1;
  for (let r = 0; r < n; r++) {
    const start = 0.18 + r * rowSpan;
    if (u >= start && u < start + rowSpan) activeRow = r;
  }

  // Right side: dot product panel
  const panelX = 438;
  const rowY = (r) => 178 + r * (n === 2 ? 128 : 96);
  const boxH = n === 2 ? 56 : 48;

  const isDec = mode === "decrypt";
  const vecLabel = isDec ? `C${b + 1}` : `P${b + 1}`;
  const matLabel = isDec ? "K⁻¹" : "K";

  return (
    <g>
      {/* Big block counter (matches SHA-256 rounds style) */}
      <text x={960} y={114} textAnchor="end" className="display" fontSize={78} fill={C.ink}>
        {b + 1}
        <tspan fontSize={28} fill={C.ink} opacity={0.4}>
          /{blocks.length}
        </tspan>
      </text>

      {/* Matrix K */}
      <text x={mx + matW / 2} y={my - 22} textAnchor="middle" className="display" fontSize={20} fill={C.ink}>
        {matLabel}
      </text>
      {/* Matrix brackets */}
      <path
        d={`M ${mx - 2} ${my - 8} L ${mx - 12} ${my - 8} L ${mx - 12} ${my + matW + 8} L ${mx - 2} ${my + matW + 8}`}
        fill="none"
        stroke={C.ink}
        strokeWidth={3.5}
      />
      <path
        d={`M ${mx + matW + 2} ${my - 8} L ${mx + matW + 12} ${my - 8} L ${mx + matW + 12} ${my + matW + 8} L ${mx + matW + 2} ${my + matW + 8}`}
        fill="none"
        stroke={C.ink}
        strokeWidth={3.5}
      />

      {activeMatrix.map((row, r) =>
        row.map((val, c) => {
          const x = mx + c * (cell + gap);
          const y = my + r * (cell + gap);
          const isLit = r === activeRow;
          const color = ROW_COLORS[r];
          return (
            <g key={`${r}-${c}`}>
              <Block
                x={x}
                y={y}
                w={cell}
                h={cell}
                fill={isLit ? color : C.card}
                stroke={isLit ? C.ink : color}
                sw={isLit ? 3 : 2}
                shadow={3}
              />
              <text
                x={x + cell / 2}
                y={y + cell / 2 + 8}
                textAnchor="middle"
                className="mono"
                fontSize={n === 2 ? 26 : 22}
                fill={isLit ? "#fff" : C.ink}
              >
                {val}
              </text>
            </g>
          );
        }),
      )}

      {/* Multiply sign */}
      <text
        x={mx + matW + 30}
        y={my + matW / 2 + 10}
        textAnchor="middle"
        className="display"
        fontSize={30}
        fill={C.ink}
      >
        ×
      </text>

      {/* Column vector P[b] */}
      <g opacity={intro} transform={`translate(0 ${(1 - intro) * 24})`}>
        <text x={vx + cell / 2} y={my - 22} textAnchor="middle" className="display" fontSize={20} fill={C.blue}>
          {vecLabel} ({blk.letters.join("")})
        </text>
        <path
          d={`M ${vx - 2} ${my - 8} L ${vx - 11} ${my - 8} L ${vx - 11} ${my + matW + 8} L ${vx - 2} ${my + matW + 8}`}
          fill="none"
          stroke={C.ink}
          strokeWidth={3.5}
        />
        <path
          d={`M ${vx + cell + 2} ${my - 8} L ${vx + cell + 11} ${my - 8} L ${vx + cell + 11} ${my + matW + 8} L ${vx + cell + 2} ${my + matW + 8}`}
          fill="none"
          stroke={C.ink}
          strokeWidth={3.5}
        />
        {blk.vec.map((v, i) => {
          const y = my + i * (cell + gap);
          return (
            <g key={i}>
              <Block x={vx} y={y} w={cell} h={cell} fill={C.blueLight} shadow={3} />
              <text
                x={vx + cell / 2}
                y={y + cell / 2 + 6}
                textAnchor="middle"
                className="mono"
                fontSize={n === 2 ? 24 : 20}
                fill={C.ink}
              >
                {v}
              </text>
              <text
                x={vx + cell - 7}
                y={y + 15}
                textAnchor="end"
                className="mono"
                fontSize={11}
                fill={C.blue}
              >
                {blk.letters[i]}
              </text>
            </g>
          );
        })}
      </g>

      {/* Right panel: row-by-row dot product */}
      {blk.rows.map((rowData, r) => {
        const start = 0.18 + r * rowSpan;
        const ru = clamp((u - start) / rowSpan);
        const showTerms = easeOut(seg(ru, 0, 0.45));
        const showProds = easeOut(seg(ru, 0.42, 0.72));
        const showSum = easeInOut(seg(ru, 0.72, 1));
        const y = rowY(r);
        const color = ROW_COLORS[r];
        const termW = n === 2 ? 124 : 96;
        const termGap = n === 2 ? 32 : 24;
        const sumX = panelX + n * termW + (n - 1) * termGap + 34;

        if (ru <= 0) {
          return (
            <rect
              key={r}
              x={panelX}
              y={y}
              width={sumX + 94 - panelX}
              height={boxH}
              fill="none"
              stroke={C.faint}
              strokeDasharray="5 4"
            />
          );
        }

        return (
          <g key={r}>
            <text x={panelX} y={y - 10} className="mono" fontSize={13} fill={color} opacity={showTerms}>
              row {r + 1} · {vecLabel}
            </text>

            {rowData.terms.map((tm, j) => {
              const tx = panelX + j * (termW + termGap);
              return (
                <g key={j} opacity={showTerms}>
                  <Block x={tx} y={y} w={termW} h={boxH} fill={C.card} stroke={color} sw={2.5} shadow={3} />
                  <text
                    x={tx + termW / 2}
                    y={y + (showProds > 0.3 ? boxH * 0.42 : boxH * 0.6)}
                    textAnchor="middle"
                    className="mono"
                    fontSize={n === 2 ? 16 : 14}
                    fill={C.ink}
                  >
                    {tm.k}×{tm.p}
                  </text>
                  {showProds > 0 && (
                    <text
                      x={tx + termW / 2}
                      y={y + boxH * 0.82}
                      textAnchor="middle"
                      className="display"
                      fontSize={n === 2 ? 17 : 15}
                      fill={color}
                      opacity={showProds}
                    >
                      = {tm.prod}
                    </text>
                  )}
                  {j < n - 1 && (
                    <text
                      x={tx + termW + termGap / 2}
                      y={y + boxH / 2 + 7}
                      textAnchor="middle"
                      className="display"
                      fontSize={22}
                      fill={C.ink}
                    >
                      +
                    </text>
                  )}
                </g>
              );
            })}

            {/* = rawSum */}
            <g opacity={showSum}>
              <text
                x={sumX - 17}
                y={y + boxH / 2 + 7}
                textAnchor="middle"
                className="display"
                fontSize={22}
                fill={C.ink}
              >
                =
              </text>
              <Block
                x={lerp(sumX - 14, sumX, showSum)}
                y={y}
                w={94}
                h={boxH}
                fill={C.yellow}
                shadow={4}
              />
              <text
                x={lerp(sumX - 14, sumX, showSum) + 47}
                y={y + boxH / 2 + 8}
                textAnchor="middle"
                className="display"
                fontSize={24}
                fill={C.ink}
              >
                {rowData.rawSum}
              </text>
            </g>
          </g>
        );
      })}

      {/* Progress ticks at bottom */}
      {blocks.map((item, idx) => {
        const tickW = Math.min(80, 880 / blocks.length - 8);
        const x = 56 + idx * (tickW + 8);
        return (
          <g key={idx}>
            <rect
              x={x}
              y={516}
              width={tickW}
              height={16}
              fill={idx < b ? C.ink : idx === b ? C.red : C.grey}
            />
            <text x={x + tickW / 2} y={554} textAnchor="middle" className="mono" fontSize={13} fill={C.ink}>
              {item.letters.join("")}
            </text>
          </g>
        );
      })}
    </g>
  );
}
