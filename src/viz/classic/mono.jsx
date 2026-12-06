import { ALPHABET } from "../../crypto/mod26";
import { C, appear, stepAt } from "../util";
import { Arrow, Hint, Note, ProgressRows, Tile } from "../parts";

const CW = 34;
const X0 = 500 - (26 * CW) / 2;
const colX = (i) => X0 + i * CW;

// Plain alphabet row on top, cipher alphabet row underneath.
function AlphabetRows({ cipherAlpha, y, shown = 26, highlight = -1 }) {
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

// Mono scene 1: the key is the whole cipher alphabet — one letter under each plain letter.
export function SceneMonoAlphabet({ trace, p }) {
  const shown = Math.floor(appear(p, 0.15, 0.85) * 26 + 0.001);
  return (
    <g>
      <Hint>the key is the alphabet in a new order (a permutation): 26! ≈ 4 × 10²⁶ possible keys</Hint>
      <AlphabetRows cipherAlpha={trace.cipherAlpha} y={220} shown={shown} />
      <g opacity={appear(p, 0.88, 0.98)}>
        <text x={500} y={440} textAnchor="middle" className="mono" fontSize={16} fill={C.ink} opacity={0.75}>
          each plain letter swaps with the letter right under it
        </text>
      </g>
    </g>
  );
}

// Mono scene 2: swap each message letter using the two rows.
export function SceneMonoSwap({ trace, p }) {
  const { steps } = trace;
  if (steps.length === 0) return <Note>type letters A–Z to start</Note>;
  const dec = trace.mode === "decrypt";
  const { i, t } = stepAt(p, steps.length);
  const col = steps[i].idx;
  const go = appear(t, 0.25, 0.6);
  return (
    <g>
      <ProgressRows
        inTokens={[...trace.input]}
        outTokens={steps.map((s) => s.out)}
        active={[i]}
        revealed={i + (t > 0.8 ? 1 : 0)}
      />
      <AlphabetRows cipherAlpha={trace.cipherAlpha} y={230} highlight={col} />
      <Arrow
        x1={colX(col) + 14}
        y1={dec ? 306 : 282}
        x2={colX(col) + 14}
        y2={dec ? 306 - 24 * go : 282 + 24 * go}
        color={C.red}
        width={3}
        opacity={go}
      />
      <text x={500} y={445} textAnchor="middle" className="display" fontSize={26} fill={C.ink} opacity={appear(t, 0.4, 0.7)}>
        {steps[i].ch} → {steps[i].out}
      </text>
    </g>
  );
}
