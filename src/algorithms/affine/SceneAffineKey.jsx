import { ALPHABET } from "../mod26";
import { Arrow, Hint, Tile } from "../../components/parts";
import { C, appear } from "../../scenes/util";

// Affine / Caesar scene 1: the key, why a needs an inverse (affine only), and the
// full 26-letter substitution the key produces.
export default function SceneAffineKey({ trace, p }) {
  const { a, b, aInv, mapping } = trace;
  const dec = trace.mode === "decrypt";
  const cw = 33;
  const x0 = 500 - (26 * cw) / 2;
  const caesar = trace.caesar;
  let formula, filled, note;
  if (caesar) {
    formula = dec ? "p = (c − k) mod 26" : "c = (p + k) mod 26";
    filled = dec ? `p = (c − ${b}) mod 26` : `c = (p + ${b}) mod 26`;
    note = `shift every letter ${dec ? "back" : "forward"} by k = ${b} (A→${mapping[0]}, B→${mapping[1]}, …)`;
  } else {
    formula = dec ? "p = a⁻¹ · (c − b) mod 26" : "c = (a · p + b) mod 26";
    filled = dec ? `p = ${aInv} · (c − ${b}) mod 26` : `c = (${a} · p + ${b}) mod 26`;
    note = `gcd(${a}, 26) = 1 ✓ so a has an inverse: a⁻¹ = ${aInv} (because ${a} × ${aInv} = ${a * aInv} ≡ 1 mod 26)`;
  }

  return (
    <g>
      <Hint>each letter is a number {dec ? "c" : "p"} (A=0 … Z=25)</Hint>
      <g opacity={appear(p, 0, 0.15)}>
        <text x={500} y={180} textAnchor="middle" className="display" fontSize={34} fill={C.ink}>
          {formula}
        </text>
        <text x={500} y={222} textAnchor="middle" className="mono" fontSize={22} fill={C.blue}>
          {filled}
        </text>
      </g>
      <g opacity={appear(p, 0.15, 0.3)}>
        <text x={500} y={272} textAnchor="middle" className="mono" fontSize={17} fill={C.ink} opacity={0.75}>
          {note}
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
