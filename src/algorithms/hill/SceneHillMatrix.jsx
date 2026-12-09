import { Block } from "../../components/Block";
import { C, seg, easeOut } from "../../scenes/util";

function MatrixGrid({ matrix, x0, y0, cell, gap, fill, label, sublabel, highlight, opacity = 1, fontSize, shadow = 4 }) {
  const n = matrix.length;
  const total = n * cell + (n - 1) * gap;
  const bx1 = x0 - 16;
  const bx2 = x0 + total + 16;
  const by1 = y0 - 10;
  const by2 = y0 + total + 10;
  const font = fontSize ?? (n === 2 ? 32 : 24);

  return (
    <g opacity={opacity}>
      {label && (
        <text x={x0 + total / 2} y={by1 - 18} textAnchor="middle" className="display" fontSize={22} fill={C.ink}>
          {label}
          {sublabel && (
            <tspan className="mono" fontSize={14} fill={C.red} dx={8}>
              {sublabel}
            </tspan>
          )}
        </text>
      )}
      {/* Square brackets */}
      <path
        d={`M ${bx1 + 12} ${by1} L ${bx1} ${by1} L ${bx1} ${by2} L ${bx1 + 12} ${by2}`}
        fill="none"
        stroke={C.ink}
        strokeWidth={4}
      />
      <path
        d={`M ${bx2 - 12} ${by1} L ${bx2} ${by1} L ${bx2} ${by2} L ${bx2 - 12} ${by2}`}
        fill="none"
        stroke={C.ink}
        strokeWidth={4}
      />

      {matrix.map((row, r) =>
        row.map((val, c) => {
          const x = x0 + c * (cell + gap);
          const y = y0 + r * (cell + gap);
          return (
            <g key={`${r}-${c}`}>
              <Block
                x={x}
                y={y}
                w={cell}
                h={cell}
                fill={highlight ? C.yellow : fill}
                shadow={shadow}
              />
              <text
                x={x + cell / 2}
                y={y + cell / 2 + font * 0.36}
                textAnchor="middle"
                className="mono"
                fontSize={font}
                fill={C.ink}
              >
                {val}
              </text>
            </g>
          );
        }),
      )}
    </g>
  );
}

// Scene 2: Display key matrix K, compute det(K) mod 26, check gcd(det, 26) = 1,
// show adj(K) and K^-1 = D^-1 · adj(K) mod 26 (highlighted when decrypting).
export default function SceneHillMatrix({ trace, p }) {
  const { n, keyMatrix, adjMatrix, inverseMatrix, det, detMod26, detGcd, detInv, invertible, mode } = trace;
  const isDec = mode === "decrypt";

  const showK = easeOut(seg(p, 0, 0.22));
  const showDet = easeOut(seg(p, 0.24, 0.48));
  const showGcd = easeOut(seg(p, 0.5, 0.68));
  const showAdj = easeOut(seg(p, 0.7, 0.82));
  const showInv = easeOut(seg(p, 0.84, 0.98));

  const cell = n === 2 ? 92 : 68;
  const gap = 12;
  const matSize = n * cell + (n - 1) * gap;
  const kx = 100;
  const ky = 200 + (228 - matSize) / 2;
  const adjCell = n === 2 ? 34 : 28;
  const adjSize = n * adjCell + (n - 1) * 4;

  const detFormula =
    n === 2
      ? `${keyMatrix[0][0]}·${keyMatrix[1][1]} − ${keyMatrix[0][1]}·${keyMatrix[1][0]} = ${det}`
      : `det(3×3) = ${det}`;

  return (
    <g>
      {/* Left: Key Matrix K */}
      <g transform={`translate(0 ${(1 - showK) * 20})`}>
        <MatrixGrid
          matrix={keyMatrix}
          x0={kx}
          y0={ky}
          cell={cell}
          gap={gap}
          fill={C.blueLight}
          highlight={!isDec}
          label="K"
          sublabel={!isDec ? "active" : ""}
          opacity={showK}
        />
      </g>

      {/* Center: Determinant + gcd check */}
      <g opacity={showDet} transform={`translate(${(1 - showDet) * 18} 0)`}>
        <Block x={360} y={168} w={270} h={112} fill={C.card} shadow={5} />
        <text x={378} y={198} className="mono" fontSize={14} fill={C.blue}>
          determinant
        </text>
        <text x={378} y={230} className="mono" fontSize={18} fill={C.ink}>
          {detFormula}
        </text>
        <text x={378} y={260} className="mono" fontSize={16} fill={C.ink}>
          det mod 26 = <tspan fill={C.red}>{detMod26}</tspan>
        </text>
      </g>

      <g opacity={showGcd} transform={`translate(${(1 - showGcd) * 18} 0)`}>
        <Block
          x={360}
          y={312}
          w={270}
          h={118}
          fill={invertible ? "#dcfce7" : "#fee2e2"}
          stroke={invertible ? "#16a34a" : C.red}
          shadow={5}
        />
        <text
          x={378}
          y={342}
          className="display"
          fontSize={18}
          fill={invertible ? "#16a34a" : C.red}
        >
          {invertible ? "INVERTIBLE ✓" : "SINGULAR ✗"}
        </text>
        <text x={378} y={374} className="mono" fontSize={16} fill={C.ink}>
          gcd({detMod26}, 26) = {detGcd}
        </text>
        <text x={378} y={404} className="mono" fontSize={15} fill={C.ink} opacity={0.8}>
          {invertible ? `D⁻¹ = ${detMod26}⁻¹ mod 26 = ${detInv}` : "no mod-26 inverse"}
        </text>
      </g>

      {/* Right: Inverse Matrix K^-1 */}
      {invertible && inverseMatrix ? (
        <g transform={`translate(${(1 - showInv) * 24} 0)`}>
          <MatrixGrid
            matrix={inverseMatrix}
            x0={708}
            y0={ky}
            cell={cell}
            gap={gap}
            fill={C.card}
            highlight={isDec}
            label="K⁻¹ mod 26"
            sublabel={isDec ? "active" : ""}
            opacity={showInv}
          />
        </g>
      ) : (
        <g opacity={showInv}>
          <Block x={690} y={240} w={250} h={110} fill={C.grey} shadow={4} />
          <text x={815} y={288} textAnchor="middle" className="display" fontSize={20} fill={C.red}>
            NO K⁻¹
          </text>
          <text x={815} y={318} textAnchor="middle" className="mono" fontSize={13} fill={C.ink}>
            pick det coprime to 26
          </text>
        </g>
      )}
      {/* Bottom: adjugate, then K⁻¹ = D⁻¹ · adj(K) mod 26 */}
      <g opacity={showAdj} transform={`translate(0 ${(1 - showAdj) * 16})`}>
        <text x={100} y={482 + adjSize / 2 + 8} className="display" fontSize={20} fill={C.ink}>
          adj(K) =
        </text>
        <MatrixGrid
          matrix={adjMatrix}
          x0={222}
          y0={482}
          cell={adjCell}
          gap={4}
          fill={C.card}
          fontSize={15}
          shadow={2}
        />
        <text x={222 + adjSize + 40} y={482 + adjSize / 2 - 6} className="mono" fontSize={16} fill={C.ink}>
          {invertible ? "K⁻¹ = D⁻¹ · adj(K) mod 26" : "K⁻¹ needs D⁻¹, which does not exist"}
        </text>
        {invertible && (
          <text x={222 + adjSize + 40} y={482 + adjSize / 2 + 20} className="mono" fontSize={16} fill={C.blue}>
            = {detInv} · adj(K) mod 26 <tspan fill={C.ink} opacity={0.65}>(K · K⁻¹ ≡ I)</tspan>
          </text>
        )}
      </g>
    </g>
  );
}
