import { useMemo } from "react";
import { DES_PRESETS, desTrace, parseBlock64 } from "./des";
import { Block } from "../../components/Block";
import { C } from "../../scenes/util";
import { polyPoints, sampleWord, useLiveSeconds } from "../../components/previews/live";
import { PreviewSvg, PulsePacket } from "../../components/previews/parts";

// Feistel wires inside the DES preview, used for the moving signal pulses
const W_R_TO_F = [[926, 134], [926, 186], [878, 186]];
const W_F_TO_XOR = [[796, 186], [758, 186]];
const W_L_TO_XOR = [[744, 134], [744, 172]];
const W_CROSS_R = [[926, 186], [744, 240]];
const W_CROSS_L = [[744, 200], [926, 240]];

// DES: one Feistel round at a time — L/R halves, F-function S-boxes, XOR, and the output.
export default function DesPreview() {
  const sec = useLiveSeconds();
  const word = sampleWord(sec);
  const des = useMemo(
    () => desTrace(parseBlock64(word.padEnd(8, "!"), "ascii"), parseBlock64(DES_PRESETS[1].key, "ascii"), "encrypt"),
    [word],
  );
  const roundIdx = Math.floor(sec * 2.6) % 16;
  const r = des.rounds[roundIdx];
  const phase = (sec * 2.6) % 1;

  return (
    <PreviewSvg viewBox="698 104 274 196">
      <Block x={706} y={112} w={76} h={24} fill={C.blueLight} stroke={C.blue} sw={1.6} shadow={2} />
      <text x={744} y={128} textAnchor="middle" className="mono" fontSize={10.5} fill={C.ink}>
        L:{r.L_inHex.slice(0, 6)}
      </text>
      <text x={835} y={128} textAnchor="middle" className="mono" fontSize={11} fill={C.red}>
        R{String(roundIdx + 1).padStart(2, "0")}/16
      </text>
      <Block x={888} y={112} w={76} h={24} fill="#ffd6cc" stroke={C.red} sw={1.6} shadow={2} />
      <text x={926} y={128} textAnchor="middle" className="mono" fontSize={10.5} fill={C.ink}>
        R:{r.R_inHex.slice(0, 6)}
      </text>

      <polyline points={polyPoints(W_R_TO_F)} fill="none" stroke={C.red} strokeWidth={2} />
      <polyline points={polyPoints(W_F_TO_XOR)} fill="none" stroke={C.red} strokeWidth={2} />
      <polyline points={polyPoints(W_L_TO_XOR)} fill="none" stroke={C.blue} strokeWidth={2} />
      <line x1={926} y1={186} x2={744} y2={240} stroke={C.ink} strokeWidth={1.8} strokeDasharray="4 3" />
      <line x1={744} y1={200} x2={926} y2={240} stroke={C.ink} strokeWidth={2} />

      <PulsePacket pts={W_R_TO_F} t={phase * 2} color={C.red} />
      <PulsePacket pts={W_F_TO_XOR} t={phase * 2 + 0.3} color={C.yellow} />
      <PulsePacket pts={W_CROSS_R} t={phase} color={C.blue} />
      <PulsePacket pts={W_CROSS_L} t={phase} color={C.yellow} />

      <circle cx={744} cy={186} r={13} fill={C.yellow} stroke={C.ink} strokeWidth={2} />
      <text x={744} y={191} textAnchor="middle" className="display" fontSize={17} fill={C.ink}>
        ⊕
      </text>

      <Block x={796} y={158} w={82} h={54} fill={C.card} stroke={C.red} sw={2} shadow={3} />
      <text x={837} y={173} textAnchor="middle" className="mono" fontSize={10} fill={C.red}>
        F(R, K{r.keyNum})
      </text>
      {r.sboxLookups.map((sb, i) => (
        <rect
          key={sb.box}
          x={801 + (i % 4) * 18.5}
          y={178 + Math.floor(i / 4) * 15}
          width={15}
          height={12}
          fill={(roundIdx + i) % 3 === 0 ? C.yellow : C.blueLight}
          stroke={C.ink}
          strokeWidth={1}
        />
      ))}

      <Block x={706} y={238} w={76} h={24} fill={C.blueLight} stroke={C.blue} sw={1.6} shadow={2} />
      <text x={744} y={254} textAnchor="middle" className="mono" fontSize={10.5} fill={C.ink}>
        {r.L_outHex.slice(0, 8)}
      </text>
      <Block x={888} y={238} w={76} h={24} fill={C.yellow} sw={1.6} shadow={2} />
      <text x={926} y={254} textAnchor="middle" className="mono" fontSize={10.5} fill={C.ink}>
        {r.R_outHex.slice(0, 8)}
      </text>

      <rect x={706} y={270} width={258} height={22} fill={C.ink} />
      <text x={714} y={285} className="mono" fontSize={11} fill={C.yellow}>
        FP → 0x{des.outputHex}
      </text>
    </PreviewSvg>
  );
}
