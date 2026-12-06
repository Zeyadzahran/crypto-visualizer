import { ALPHABET } from "../mod26";
import { Tile } from "../../components/parts";
import { C } from "../../scenes/util";
import { CW, X0, colX } from "./layout";

// Plain alphabet row on top, cipher alphabet row underneath.
export default function AlphabetRows({ cipherAlpha, y, shown = 26, highlight = -1 }) {
  return (
    <g>
      {highlight >= 0 && (
        <rect x={colX(highlight) - 4} y={y - 8} width={CW + 2} height={146} fill={C.yellow} stroke={C.ink} strokeWidth={2} />
      )}
      <text x={X0 - 10} y={y + 30} textAnchor="end" className="mono" fontSize={13} fill={C.ink} opacity={0.6}>
        plain
      </text>
      <text x={X0 - 10} y={y + 108} textAnchor="end" className="mono" fontSize={13} fill={C.ink} opacity={0.6}>
        cipher
      </text>
      {[...ALPHABET].map((ch, i) => (
        <Tile key={ch} x={colX(i)} y={y} w={CW - 6} h={48} ch={ch} shadow={0} size={20} />
      ))}
      {[...cipherAlpha].map((ch, i) => (
        <Tile
          key={`c${ch}`}
          x={colX(i)}
          y={y + 78}
          w={CW - 6}
          h={48}
          ch={ch}
          shadow={0}
          size={20}
          fill={C.blueLight}
          opacity={i < shown ? 1 : 0}
        />
      ))}
    </g>
  );
}
