import { C, appear } from "../../scenes/util";
import PlayfairGrid from "./PlayfairGrid";

// Playfair scene 1: fill the 5×5 grid with the keyword, then the rest of the alphabet.
export default function ScenePfGrid({ trace, p, keys }) {
  const shown = Math.floor(appear(p, 0.1, 0.85) * 25 + 0.001);
  return (
    <g>
      <PlayfairGrid grid={trace.grid} keyCount={trace.keyCount} shown={shown} />
      <g transform="translate(500 190)" className="mono" fontSize={18} fill={C.ink}>
        <text opacity={appear(p, 0, 0.1)}>
          keyword: <tspan className="display" fill={C.red}>{keys.key || "—"}</tspan>
        </text>
        <text y={44} opacity={appear(p, 0.1, 0.2) * 0.75}>1. keyword letters first (no repeats)</text>
        <text y={78} opacity={appear(p, 0.4, 0.5) * 0.75}>2. then the rest of the alphabet</text>
        <text y={112} opacity={appear(p, 0.6, 0.7) * 0.75}>3. I and J share one cell</text>
        <text y={178} opacity={appear(p, 0.88, 0.98)} className="display" fontSize={22}>
          25 cells, every letter once.
        </text>
      </g>
    </g>
  );
}
