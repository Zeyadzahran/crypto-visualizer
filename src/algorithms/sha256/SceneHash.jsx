import { toHex32 } from "./sha256";
import { Block } from "../../components/Block";
import { C, seg, lerp, easeOut, easeInOut } from "../../scenes/util";

const NAMES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const BW = 104;
const BH = 56;
const bx = (i) => 36 + i * 116;

// Scene 5: add each register to its starting value H0..H7, then glue the
// eight results together. That string is the hash.
export default function SceneHash({ trace, p }) {
  const block = trace.blocks[0];
  const top = easeOut(seg(p, 0, 0.15)); // H0..H7
  const mid = easeOut(seg(p, 0.08, 0.23)); // registers after round 64
  const fade = seg(p, 0.6, 0.72); // rows 1-2 leave
  const glue = easeInOut(seg(p, 0.62, 0.9)); // results slide together

  return (
    <g>
      {NAMES.map((n, i) => {
        const res = easeOut(seg(p, 0.28 + i * 0.03, 0.4 + i * 0.03));
        return (
          <g key={n}>
            <g opacity={top * (1 - fade)}>
              <text x={bx(i) + 6} y={140} className="mono" fontSize={13} fill={C.ink} opacity={0.6}>H{i}</text>
              <Block x={bx(i)} y={148} w={BW} h={BH} fill={C.grey} shadow={4} />
              <text x={bx(i) + BW / 2} y={182} textAnchor="middle" className="mono" fontSize={16} fill={C.ink}>{toHex32(block.hIn[i])}</text>
            </g>
            <g opacity={mid * (1 - fade)}>
              <text x={bx(i) + BW / 2} y={232} textAnchor="middle" className="display" fontSize={26} fill={C.ink}>+</text>
              <text x={bx(i) + 6} y={256} className="mono" fontSize={13} fill={C.ink} opacity={0.6}>{n}</text>
              <Block x={bx(i)} y={264} w={BW} h={BH} fill={C.card} shadow={4} />
              <text x={bx(i) + BW / 2} y={298} textAnchor="middle" className="mono" fontSize={16} fill={C.ink}>{toHex32(block.final[i])}</text>
              <text x={bx(i) + BW / 2} y={350} textAnchor="middle" className="display" fontSize={26} fill={C.ink} opacity={res}>=</text>
            </g>
            {res > 0 && (
              <ResultBox
                x={lerp(bx(i), 68 + i * 108, glue)}
                y={lerp(370, 300, glue)}
                value={block.hOut[i]}
                opacity={res}
              />
            )}
          </g>
        );
      })}

      <g opacity={easeOut(seg(p, 0.9, 1))}>
        <text x={500} y={430} textAnchor="middle" className="display" fontSize={30} fill={C.ink}>
          256 bits. done.
        </text>
      </g>
    </g>
  );
}

function ResultBox({ x, y, value, opacity }) {
  return (
    <g opacity={opacity}>
      <Block x={x} y={y} w={108} h={BH} fill={C.yellow} shadow={4} />
      <text x={x + 54} y={y + 35} textAnchor="middle" className="mono" fontSize={17} fill={C.ink}>
        {toHex32(value)}
      </text>
    </g>
  );
}
