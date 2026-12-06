import { Hint } from "../../components/parts";
import { C, appear } from "../../scenes/util";
import AlphabetRows from "./AlphabetRows";

// Mono scene 1: the key is the whole cipher alphabet — one letter under each plain letter.
export default function SceneMonoAlphabet({ trace, p }) {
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
