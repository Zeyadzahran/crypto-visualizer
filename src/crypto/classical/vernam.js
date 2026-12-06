import { onlyLetters, toNum } from "./letters";

// Vernam: XOR each letter's 5-bit code (A=0 … Z=25) with the key's

export const bits5 = (n) => n.toString(2).padStart(5, "0");

export function vernamTrace(text, keyText) {
  const input = onlyLetters(text);
  const key = onlyLetters(keyText);
  const error = key ? null : "the key needs at least one letter";
  const steps = error
    ? []
    : [...input].map((ch, i) => {
        const kch = key[i % key.length];
        const p = toNum(ch);
        const k = toNum(kch);
        const c = p ^ k;
        return { ch, kch, p, k, c, pBits: bits5(p), kBits: bits5(k), cBits: bits5(c) };
      });
  return {
    mode: "encrypt",
    error,
    input,
    key,
    keyRepeats: Boolean(key) && key.length < input.length,
    steps,
    output: steps.map((s) => s.cBits).join(" "),
  };
}
