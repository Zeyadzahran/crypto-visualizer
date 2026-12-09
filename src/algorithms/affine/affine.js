import { ALPHABET, mod, modInverse, onlyLetters, toChar, toNum } from "../mod26";

// Affine (course notation): c = (a·p + b) mod 26, p = a⁻¹·(c − b) mod 26.
// Caesar is the special case a = 1, b = k: c = (p + k) mod 26.

export function affineTrace(text, a, b, mode = "encrypt") {
  const input = onlyLetters(text);
  const aInv = modInverse(a);
  const error = aInv === null ? `a = ${a} has no inverse mod 26 — pick a with gcd(a, 26) = 1` : null;
  const dec = mode === "decrypt";
  const apply = (x) => (dec ? aInv * (x - b) : a * x + b);
  const steps = error
    ? []
    : [...input].map((ch) => {
        const x = toNum(ch);
        const raw = apply(x);
        return { ch, x, raw, y: mod(raw), out: toChar(raw) };
      });
  // Full 26-letter substitution the key produces (used to draw the mapping strip)
  const mapping = error ? [] : [...ALPHABET].map((_, x) => toChar(apply(x)));
  return { mode, a, b, aInv, error, input, steps, mapping, output: steps.map((s) => s.out).join("") };
}
