import { ALPHABET } from "../mod26";
import { Arrow, Hint, Tile } from "../../components/parts";
import { C, appear } from "../../scenes/util";

// Affine scene 1: the key (a, b), why a needs an inverse, and the full
// 26-letter substitution the key produces.
export default function SceneAffineKey({ trace, p }) {
  const { a, b, aInv, mapping } = trace;
  const dec = trace.mode === "decrypt";
  const cw = 33;
  const x0 = 500 - (26 * cw) / 2;

  return (
    <g>
      <Hint>each letter is a number x (A=0 … Z=25)</Hint>
      <g opacity={appear(p, 0, 0.15)}>
        <text x={500} y={180} textAnchor="middle" className="display" fontSize={34} fill={C.ink}>
          {dec ? "D(y) = a⁻¹ · (y − b) mod 26" : "E(x) = (a · x + b) mod 26"}
        </text>
        <text x={500} y={222} textAnchor="middle" className="mono" fontSize={22} fill={C.blue}>
          {dec ? `D(y) = ${aInv} · (y − ${b}) mod 26` : `E(x) = (${a} · x + ${b}) mod 26`}
        </text>
      </g>
      <g opacity={appear(p, 0.15, 0.3)}>
        <text x={500} y={272} textAnchor="middle" className="mono" fontSize={17} fill={C.ink} opacity={0.75}>
          gcd({a}, 26) = 1 ✓ so a has an inverse: a⁻¹ = {aInv} (because {a} × {aInv} = {a * aInv} ≡ 1 mod 26)
        </text>
      </g>

      {[...ALPHABET].map((ch, i) => {
        const show = appear(p, 0.35 + (i / 26) * 0.5, 0.42 + (i / 26) * 0.5);
        return (
          <g key={ch}>
            <Tile x={x0 + i * cw} y={330} w={cw - 4} h={54} ch={ch} sub={i} shadow={0} size={18} opacity={appear(p, 0.3, 0.4)} />
            <Tile
              x={x0 + i * cw}
              y={420}
              w={cw - 4}
              h={44}
              ch={mapping[i]}
              fill={C.yellow}
              shadow={0}
              size={18}
              opacity={show}
            />
            <Arrow x1={x0 + i * cw + 14} y1={388} x2={x0 + i * cw + 14} y2={414} width={1.5} opacity={show} />
          </g>
        );
      })}
      <text x={500} y={500} textAnchor="middle" className="mono" fontSize={15} fill={C.ink} opacity={appear(p, 0.85, 0.95) * 0.7}>
        the key turns the alphabet into a new one — every letter has exactly one partner
      </text>
    </g>
  );
}
