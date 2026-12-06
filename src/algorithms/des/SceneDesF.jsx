import { bitsToHex } from "./des";
import { Block } from "../../components/Block";
import { C, seg, easeOut } from "../../scenes/util";

// Scene 3: Inside DES's F-function (shown on Round 1):
// R (32 bits) -> E-box (48) -> XOR K1 (48) -> 8 S-boxes (6→4 each) -> P-box (32).
export default function SceneDesF({ trace, p }) {
  const r0 = trace.rounds[0];

  const s1 = easeOut(seg(p, 0, 0.2)); // R -> E-box -> 48 bits
  const s2 = easeOut(seg(p, 0.2, 0.42)); // XOR with subkey -> 8x6-bit chunks
  const s4 = easeOut(seg(p, 0.76, 0.98)); // P-box permutation -> final 32-bit F output

  const boxW = 104;
  const boxGap = 13;
  const startX = (1000 - (8 * boxW + 7 * boxGap)) / 2;

  return (
    <g>
      <text x={960} y={70} textAnchor="end" className="mono" fontSize={15} fill={C.ink} opacity={0.6}>
        Round 1 x-ray · F(R0, K{r0.keyNum})
      </text>

      {/* Row 1: R0 (32) -> E-box -> E(R0) (48) XOR K (48) */}
      <g opacity={s1}>
        <Block x={40} y={96} w={172} h={56} fill={C.blueLight} stroke={C.blue} shadow={4} />
        <text x={52} y={117} className="mono" fontSize={12} fill={C.blue}>
          R0 (32 bits)
        </text>
        <text x={52} y={140} className="mono" fontSize={18} fill={C.ink}>
          {r0.R_inHex}
        </text>

        <text x={244} y={129} textAnchor="middle" className="mono" fontSize={13} fill={C.ink}>
          → E →
        </text>

        <Block x={276} y={96} w={252} h={56} fill={C.card} stroke={C.blue} shadow={4} />
        <text x={288} y={117} className="mono" fontSize={12} fill={C.blue}>
          E(R0) expanded (48 bits)
        </text>
        <text x={288} y={140} className="mono" fontSize={17} fill={C.ink}>
          {bitsToHex(r0.expanded48)}
        </text>
      </g>

      <g opacity={s2}>
        <text x={562} y={133} textAnchor="middle" className="display" fontSize={28} fill={C.red}>
          ⊕
        </text>

        <Block x={594} y={96} w={248} h={56} fill="#ffd6cc" stroke={C.red} shadow={4} />
        <text x={606} y={117} className="mono" fontSize={12} fill={C.red}>
          subkey K{r0.keyNum} (48 bits)
        </text>
        <text x={606} y={140} className="mono" fontSize={17} fill={C.ink}>
          {r0.subkeyHex}
        </text>

        <text x={904} y={120} textAnchor="middle" className="display" fontSize={15} fill={C.ink}>
          = 48 bits
        </text>
        <text x={904} y={142} textAnchor="middle" className="mono" fontSize={13} fill={C.ink} opacity={0.65}>
          8 × 6 chunks
        </text>
      </g>

      {/* Legend cleanly positioned above the 8 vertical chunk wires */}
      <text x={startX} y={178} className="mono" fontSize={12.5} fill={C.ink} opacity={s2 * 0.85}>
        <tspan fill={C.red}>outer 2 bits = row</tspan>
        <tspan dx={20} fill={C.blue}>inner 4 bits = col</tspan>
      </text>

      {/* Row 2 & 3: 8 chunks of 6 bits feeding into S1..S8 */}
      {r0.sboxLookups.map((sb, i) => {
        const x = startX + i * (boxW + boxGap);
        const chunkA = easeOut(seg(p, 0.26 + i * 0.015, 0.4 + i * 0.015));
        const sbA = easeOut(seg(p, 0.44 + i * 0.032, 0.58 + i * 0.032));
        const bStr = sb.chunk.join("");

        return (
          <g key={sb.box}>
            {/* 6-bit XOR chunk */}
            <g opacity={chunkA}>
              <line x1={x + boxW / 2} y1={188} x2={x + boxW / 2} y2={206} stroke={C.ink} strokeWidth={2} />
              <Block x={x} y={206} w={boxW} h={40} fill={C.card} shadow={3} />
              {/* Outer 2 bits in red (row), inner 4 bits in blue (col) */}
              <text x={x + boxW / 2} y={231} textAnchor="middle" className="mono" fontSize={16}>
                <tspan fill={C.red} fontWeight="bold">{bStr[0]}</tspan>
                <tspan fill={C.blue}>{bStr.slice(1, 5)}</tspan>
                <tspan fill={C.red} fontWeight="bold">{bStr[5]}</tspan>
              </text>
            </g>

            {/* S-Box tile */}
            <g opacity={sbA} transform={`translate(0 ${(1 - sbA) * 12})`}>
              <line x1={x + boxW / 2} y1={246} x2={x + boxW / 2} y2={268} stroke={C.ink} strokeWidth={2} />
              <Block x={x} y={268} w={boxW} h={96} fill={C.yellow} shadow={4} />
              <text x={x + boxW / 2} y={294} textAnchor="middle" className="display" fontSize={20} fill={C.ink}>
                S{sb.box}
              </text>
              <text x={x + boxW / 2} y={316} textAnchor="middle" className="mono" fontSize={12} fill={C.red}>
                row {sb.row}
              </text>
              <text x={x + boxW / 2} y={333} textAnchor="middle" className="mono" fontSize={12} fill={C.blue}>
                col {sb.col}
              </text>
              <text x={x + boxW / 2} y={354} textAnchor="middle" className="mono" fontSize={13} fill={C.ink}>
                → {sb.val} ({sb.val.toString(16).toUpperCase()})
              </text>

              {/* 4-bit output nibble */}
              <line x1={x + boxW / 2} y1={364} x2={x + boxW / 2} y2={388} stroke={C.ink} strokeWidth={2} />
              <Block x={x + 12} y={388} w={boxW - 24} h={34} fill={C.blueLight} stroke={C.blue} shadow={3} />
              <text x={x + boxW / 2} y={410} textAnchor="middle" className="mono" fontSize={15} fill={C.ink}>
                {sb.out4.join("")}
              </text>
            </g>
          </g>
        );
      })}

      {/* Row 4: P-box permutation -> final 32-bit F(R0, K1) */}
      <g opacity={s4} transform={`translate(0 ${(1 - s4) * 14})`}>
        {/* Funnel lines converging directly onto S-box output (32 bits) box center (x=241) */}
        <line x1={startX + 40} y1={432} x2={241} y2={466} stroke={C.ink} strokeWidth={2} opacity={0.45} />
        <line x1={1000 - startX - 40} y1={432} x2={241} y2={466} stroke={C.ink} strokeWidth={2} opacity={0.45} />

        <Block x={116} y={466} w={250} h={64} fill={C.card} shadow={4} />
        <text x={132} y={491} className="mono" fontSize={12} fill={C.blue}>
          S-box output (32 bits)
        </text>
        <text x={132} y={516} className="mono" fontSize={20} fill={C.ink}>
          0x{bitsToHex(r0.sboxOut32)}
        </text>

        <text x={450} y={504} textAnchor="middle" className="display" fontSize={18} fill={C.red}>
          → P-BOX →
        </text>

        <Block x={538} y={466} w={346} h={64} fill={C.yellow} shadow={5} />
        <text x={556} y={491} className="display" fontSize={15} fill={C.ink}>
          F(R0, K{r0.keyNum}) · 32 BITS
        </text>
        <text x={556} y={517} className="mono" fontSize={22} fill={C.ink}>
          0x{r0.pOutHex}
        </text>
      </g>
    </g>
  );
}
