import { K, toHex32 } from "./sha256";
import { Block } from "../../components/Block";
import { C, seg, lerp, clamp, easeOut, easeInOut } from "../../scenes/util";
import { roundStart, roundDuration } from "./pacing";

const NAMES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const RW = 104;
const RH = 80;
const RY = 300;
const rx = (i) => 36 + i * 116; // x of register slot i
const BOX_Y = 160; // temp1 / temp2 boxes

// Scene 4: 64 rounds. Each round: compute temp1/temp2, shift every register
// one slot right, then a = temp1 + temp2 and e = d + temp1.
export default function SceneRounds({ trace, local }) {
  const block = trace.blocks[0];

  let r = 0;
  while (r < 63 && local >= roundStart(r + 1)) r++;
  const u = clamp((local - roundStart(r)) / roundDuration(r));
  const R = block.rounds[r];

  const compute = easeOut(seg(u, 0, 0.35));
  const shift = easeInOut(seg(u, 0.4, 0.72));
  const land = easeOut(seg(u, 0.72, 1));

  const t2x = rx(1) + RW / 2; // above a, b, c
  const t1x = rx(5.5) + RW / 2; // above e, f, g, h
  const inputsT2 = [0, 1, 2];
  const inputsT1 = [4, 5, 6, 7];

  return (
    <g>
      {/* big round counter */}
      <text x={960} y={118} textAnchor="end" className="display" fontSize={84} fill={C.ink}>
        {r + 1}
        <tspan fontSize={30} fill={C.ink} opacity={0.4}>/64</tspan>
      </text>

      {/* wires from registers up to temp1 / temp2 */}
      {inputsT2.map((i) => (
        <line key={`w2${i}`} x1={rx(i) + RW / 2} y1={RY} x2={t2x} y2={BOX_Y + 62} stroke={C.blue} strokeWidth={2.5} opacity={compute * (1 - shift)} />
      ))}
      {inputsT1.map((i) => (
        <line key={`w1${i}`} x1={rx(i) + RW / 2} y1={RY} x2={t1x} y2={BOX_Y + 62} stroke={C.red} strokeWidth={2.5} opacity={compute * (1 - shift)} />
      ))}

      {/* temp2 = Σ0(a) + Maj(a,b,c) */}
      <g opacity={0.35 + 0.65 * compute}>
        <Block x={t2x - 110} y={BOX_Y} w={220} h={62} fill={C.card} />
        <text x={t2x - 98} y={BOX_Y + 22} className="mono" fontSize={12.5} fill={C.blue}>temp2 = Σ0(a) + Maj(a,b,c)</text>
        <text x={t2x - 98} y={BOX_Y + 48} className="mono" fontSize={20} fill={C.ink}>{toHex32(R.temp2)}</text>
      </g>
      {/* temp1 = h + Σ1(e) + Ch(e,f,g) + K + W */}
      <g opacity={0.35 + 0.65 * compute}>
        <Block x={t1x - 150} y={BOX_Y} w={300} h={62} fill={C.card} />
        <text x={t1x - 138} y={BOX_Y + 22} className="mono" fontSize={12.5} fill={C.red}>temp1 = h + Σ1(e) + Ch(e,f,g) + K + W</text>
        <text x={t1x - 138} y={BOX_Y + 48} className="mono" fontSize={20} fill={C.ink}>{toHex32(R.temp1)}</text>
      </g>

      {/* fixed slot labels */}
      {NAMES.map((n, i) => (
        <text key={n} x={rx(i) + RW / 2} y={RY + RH + 34} textAnchor="middle" className="display" fontSize={24} fill={C.ink}>
          {n}
        </text>
      ))}
      {NAMES.map((_, i) => (
        <rect key={i} x={rx(i)} y={RY} width={RW} height={RH} fill="none" stroke={C.faint} strokeDasharray="5 4" />
      ))}

      {/* old registers sliding one slot right (h falls off the end) */}
      {R.before.map((v, i) => {
        if (i === 7) {
          return (
            <g key="h" opacity={1 - shift} transform={`translate(${shift * 60} ${shift * 40})`}>
              <Register x={rx(7)} value={v} fill={C.card} />
            </g>
          );
        }
        // d slides into e and then becomes d + temp1
        const isD = i === 3;
        const value = isD && land > 0.5 ? R.after[4] : v;
        const fill = isD && land > 0 ? C.red : C.card;
        return <Register key={i} x={lerp(rx(i), rx(i + 1), shift)} value={value} fill={fill} light={isD && land > 0} />;
      })}

      {/* new a = temp1 + temp2 drops in from the temp2 box */}
      {land > 0 && (
        <g opacity={land}>
          <Register x={lerp(t2x - RW / 2, rx(0), land)} y={lerp(BOX_Y, RY, land)} value={R.after[0]} fill={C.yellow} />
        </g>
      )}
      {land > 0.4 && (
        <text x={rx(4) + RW / 2} y={RY - 12} textAnchor="middle" className="mono" fontSize={14} fill={C.red}>
          d + temp1
        </text>
      )}
      {land > 0.4 && (
        <text x={rx(0) + RW / 2} y={RY - 12} textAnchor="middle" className="mono" fontSize={14} fill={C.ink}>
          temp1 + temp2
        </text>
      )}

      {/* 64 ticks: one per round, each eats one word W[t] and one constant K[t] */}
      {Array.from({ length: 64 }, (_, i) => (
        <rect key={i} x={36 + i * 14.5} y={470} width={11} height={16} fill={i < r ? C.ink : i === r ? C.red : C.grey} />
      ))}
      <text x={36} y={526} className="mono" fontSize={16} fill={C.ink}>
        W{r} = {toHex32(block.W[r])}
        <tspan dx={28}>K{r} = {toHex32(K[r])}</tspan>
      </text>
    </g>
  );
}

function Register({ x, y = RY, value, fill, light }) {
  return (
    <g>
      <Block x={x} y={y} w={RW} h={RH} fill={fill} />
      <text x={x + RW / 2} y={y + RH / 2 + 7} textAnchor="middle" className="mono" fontSize={17} fill={light ? "#fff" : C.ink}>
        {toHex32(value)}
      </text>
    </g>
  );
}
