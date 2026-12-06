import { mod } from "../mod26";
import { onlyLetters, toChar, toNum } from "./letters";

// Vigenère: shift each letter by the matching key letter

export function vigenereTrace(text, keyword, mode = "encrypt") {
  const input = onlyLetters(text);
  const key = onlyLetters(keyword);
  const error = key ? null : "the key needs at least one letter";
  const dec = mode === "decrypt";
  const steps = error
    ? []
    : [...input].map((ch, i) => {
        const kch = key[i % key.length];
        const x = toNum(ch);
        const k = toNum(kch);
        const raw = dec ? x - k : x + k;
        return { ch, x, kch, k, raw, y: mod(raw), out: toChar(raw) };
      });
  return { mode, error, input, key, steps, output: steps.map((s) => s.out).join("") };
}
