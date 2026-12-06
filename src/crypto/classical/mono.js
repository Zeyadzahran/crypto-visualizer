import { ALPHABET } from "../mod26";
import { onlyLetters, toNum } from "./letters";

// Monoalphabetic: the key is a permutation of the alphabet

// The key is 26 letters, each used once: the letter under A, under B, … under Z.
export function monoTrace(text, keyText, mode = "encrypt") {
  const input = onlyLetters(text);
  const cipherAlpha = onlyLetters(keyText);
  const missing = [...ALPHABET].filter((ch) => !cipherAlpha.includes(ch));
  const error =
    cipherAlpha.length !== 26 || missing.length > 0
      ? `the key must use all 26 letters exactly once (${cipherAlpha.length}/26${missing.length ? `, missing ${missing.join("")}` : ""})`
      : null;
  const dec = mode === "decrypt";
  const steps = error
    ? []
    : [...input].map((ch) => {
        const idx = dec ? cipherAlpha.indexOf(ch) : toNum(ch);
        return { ch, idx, out: dec ? ALPHABET[idx] : cipherAlpha[idx] };
      });
  return { mode, error, input, cipherAlpha, steps, output: steps.map((s) => s.out).join("") };
}
