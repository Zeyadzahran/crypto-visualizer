import { bitsToHex } from "./des";
import { Block } from "../../components/Block";
import { C, seg, lerp, easeOut, easeInOut } from "../../scenes/util";

// Scene 5: Final 32-bit swap (R16 || L16) -> Final Permutation (FP = IP^-1)
// -> 8 yellow hex byte blocks glue together into the 64-bit output.
export default function SceneDesFinal({ trace, p }) {
  const lHex = bitsToHex(trace.L16);
  const rHex = bitsToHex(trace.R16);
  const outBytes = [];
  for (let i = 0; i < 8; i++) {
    outBytes.push(trace.outputHex.slice(i * 2, i * 2 + 2));
  }

  const showHalves = easeOut(seg(p, 0, 0.14));
  const swap = easeInOut(seg(p, 0.16, 0.36));
  const showFP = easeOut(seg(p, 0.38, 0.56));
  const fadeTop = seg(p, 0.62, 0.74);
  const glue = easeInOut(seg(p, 0.64, 0.9));
  const doneA = easeOut(seg(p, 0.9, 1));

  const bw = 96;
  const bh = 68;
  const gap = 18;
  const spreadX = (i) => 52 + i * (bw + gap);
  const gluedX = (i) => 116 + i * bw;

  return (
    <g>
      {/* Top: L16 and R16 swap places to form R16 || L16 */}
      <g opacity={showHalves * (1 - fadeTop)}>
        <text x={500} y={122} textAnchor="middle" className="mono" fontSize={15} fill={C.ink} opacity={0.7}>
          {swap > 0.5 ? "32-bit final swap: R16 || L16" : "after round 16: L16 and R16"}
        </text>

        {/* L16 moves left -> right */}
        <g>
          <Block x={lerp(180, 520, swap)} y={142} w={300} h={64} fill={C.blueLight} stroke={C.blue} shadow={4} />
          <text
            x={lerp(180, 520, swap) + 150}
            y={182}
            textAnchor="middle"
            className="mono"
            fontSize={22}
            fill={C.ink}
          >
            L16: {lHex}
          </text>
        </g>

        {/* R16 moves right -> left */}
        <g>
          <Block x={lerp(520, 180, swap)} y={142} w={300} h={64} fill="#ffd6cc" stroke={C.red} shadow={4} />
          <text
            x={lerp(520, 180, swap) + 150}
            y={182}
            textAnchor="middle"
            className="mono"
            fontSize={22}
            fill={C.ink}
          >
            R16: {rHex}
          </text>
        </g>
      </g>

      {/* Middle: FP (IP^-1) pill */}
      <g opacity={showFP * (1 - fadeTop)}>
        <line x1={500} y1={212} x2={500} y2={244} stroke={C.ink} strokeWidth={3} />
        <Block x={340} y={244} w={320} h={58} fill={C.card} stroke={C.ink} shadow={4} />
        <text x={500} y={280} textAnchor="middle" className="display" fontSize={22} fill={C.red}>
          FP = IP⁻¹ (64 bits)
        </text>
        <line x1={500} y1={302} x2={500} y2={346} stroke={C.ink} strokeWidth={3} />
      </g>

      {/* Bottom: 8 hex bytes slide together and glue */}
      {outBytes.map((hexByte, i) => {
        const res = easeOut(seg(p, 0.42 + i * 0.015, 0.52 + i * 0.015));
        if (res <= 0) return null;
        const x = lerp(spreadX(i), gluedX(i), glue);
        const y = lerp(352, 260, glue);
        return (
          <g key={i} opacity={res}>
            <Block x={x} y={y} w={bw} h={bh} fill={C.yellow} shadow={4} />
            <text
              x={x + bw / 2}
              y={y + 44}
              textAnchor="middle"
              className="mono"
              fontSize={28}
              fill={C.ink}
            >
              {hexByte}
            </text>
          </g>
        );
      })}

      <g opacity={doneA}>
        <text x={500} y={404} textAnchor="middle" className="display" fontSize={32} fill={C.ink}>
          64 bits. {trace.mode === "decrypt" ? "decrypted." : "done."}
        </text>
        <text x={500} y={442} textAnchor="middle" className="mono" fontSize={16} fill={C.ink} opacity={0.65}>
          {trace.inputHex} → {trace.outputHex}
        </text>
      </g>
    </g>
  );
}
