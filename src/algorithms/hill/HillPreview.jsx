import { useMemo } from "react";
import { HILL_PRESETS, hillTrace } from "./hill";
import { ALPHABET } from "../mod26";
import { C } from "../../scenes/util";
import { sampleWord, useLiveSeconds } from "../../components/previews/live";
import { PreviewSvg } from "../../components/previews/parts";

// Hill cipher: 3×3 key matrix with the active row, a mod-26 wheel, and the output.
export default function HillPreview() {
  const sec = useLiveSeconds();
  const word = sampleWord(sec);
  const hill = useMemo(() => hillTrace(word, HILL_PRESETS[2].matrix, "encrypt"), [word]);
  const blk = hill.blocks[Math.floor(sec * 1.1) % Math.max(1, hill.blocks.length)];
  const rowIdx = Math.floor(sec * 3.3) % 3;
  const activeRow = blk ? blk.rows[rowIdx] : null;
  const wheelAngle = activeRow ? -(activeRow.modVal * (360 / 26)) : 0;

  return (
    <PreviewSvg viewBox="404 104 274 196">
      <text x={424} y={120} className="mono" fontSize={10} fill={C.ink} opacity={0.65}>
        3×3 KEY MATRIX K
      </text>
      <path d="M 426 128 L 420 128 L 420 222 L 426 222" fill="none" stroke={C.ink} strokeWidth={2.2} />
      <path d="M 520 128 L 526 128 L 526 222 L 520 222" fill="none" stroke={C.ink} strokeWidth={2.2} />
      {hill.keyMatrix.map((row, r) =>
        row.map((val, c) => {
          const cx = 427 + c * 31;
          const cy = 130 + r * 31;
          const isActive = r === rowIdx;
          const rowColor = r === 0 ? C.red : r === 1 ? C.blue : "#8b3dff";
          return (
            <g key={`${r}-${c}`}>
              <rect
                x={cx}
                y={cy}
                width={27}
                height={27}
                fill={isActive ? rowColor : C.card}
                stroke={isActive ? C.ink : rowColor}
                strokeWidth={isActive ? 2 : 1.3}
              />
              <text x={cx + 13.5} y={cy + 18} textAnchor="middle" className="mono" fontSize={12} fill={isActive ? "#fff" : C.ink}>
                {val}
              </text>
            </g>
          );
        }),
      )}

      {/* Rotating mod-26 wheel; the pointer at the top marks the current letter */}
      <g transform="translate(604 182)">
        <polygon points="0,-58 -6,-68 6,-68" fill={C.red} stroke={C.ink} strokeWidth={1.5} />
        <g transform={`rotate(${wheelAngle})`}>
          <circle cx={0} cy={0} r={54} fill={C.yellow} stroke={C.ink} strokeWidth={2.4} />
          <circle cx={0} cy={0} r={34} fill={C.card} stroke={C.ink} strokeWidth={2} />
          {Array.from(ALPHABET, (ch, idx) => {
            const a = (idx / 26) * Math.PI * 2 - Math.PI / 2;
            const active = activeRow && idx === activeRow.modVal;
            return (
              <text
                key={ch}
                x={Math.cos(a) * 44}
                y={Math.sin(a) * 44 + 3}
                textAnchor="middle"
                className="mono"
                fontSize={active ? 10 : 7.5}
                fontWeight={active ? "bold" : "normal"}
                fill={active ? C.red : C.ink}
              >
                {ch}
              </text>
            );
          })}
        </g>
        <circle cx={0} cy={0} r={24} fill={C.ink} />
        <text x={0} y={-2} textAnchor="middle" className="display" fontSize={18} fill={C.yellow}>
          {activeRow ? activeRow.outChar : "A"}
        </text>
        <text x={0} y={13} textAnchor="middle" className="mono" fontSize={9.5} fill={C.card}>
          ={activeRow ? activeRow.modVal : 0}
        </text>
      </g>

      <text x={422} y={248} className="mono" fontSize={11} fill={C.blue}>
        {activeRow
          ? `row${rowIdx + 1}·P = ${activeRow.rawSum} ≡ ${activeRow.modVal} (${activeRow.outChar})`
          : "K · P mod 26"}
      </text>
      <rect x={422} y={264} width={240} height={26} fill={C.ink} />
      <text x={432} y={281} className="mono" fontSize={12} fill={C.yellow}>
        {hill.paddedText} → {hill.output}
      </text>
    </PreviewSvg>
  );
}
