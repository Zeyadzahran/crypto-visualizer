import { ALPHABET } from "../mod26";
import { onlyLetters } from "./letters";

// Playfair: 5×5 keyword grid, encrypt letter pairs

// Keyword letters first, then the rest; J shares a cell with I.
export function playfairGrid(keyword) {
  const letters = (onlyLetters(keyword) + ALPHABET).replace(/J/g, "I");
  return [...new Set(letters)].join("");
}

const filler = (ch) => (ch === "X" ? "Q" : "X");

// Split into pairs. When encrypting, a doubled letter gets an X between,
// and an odd final letter gets an X after it.
function playfairPairs(s, dec) {
  const pairs = [];
  let i = 0;
  while (i < s.length) {
    const a = s[i];
    const b = s[i + 1];
    if (b === undefined || (!dec && a === b)) {
      pairs.push({ a, b: filler(a), padded: true });
      i += 1;
    } else {
      pairs.push({ a, b, padded: false });
      i += 2;
    }
  }
  return pairs;
}

export function playfairTrace(text, keyword, mode = "encrypt") {
  const input = onlyLetters(text).replace(/J/g, "I");
  const grid = playfairGrid(keyword);
  const keyCount = new Set(onlyLetters(keyword).replace(/J/g, "I")).size;
  const dec = mode === "decrypt";
  const d = dec ? 4 : 1; // shift right/down when encrypting, left/up (+4 mod 5) when decrypting
  const pos = (ch) => [Math.floor(grid.indexOf(ch) / 5), grid.indexOf(ch) % 5];
  const at = (r, c) => grid[(r % 5) * 5 + (c % 5)];

  const pairs = playfairPairs(input, dec).map(({ a, b, padded }) => {
    const [r1, c1] = pos(a);
    const [r2, c2] = pos(b);
    let rule;
    let outA;
    let outB;
    if (r1 === r2) {
      rule = "row";
      outA = [r1, (c1 + d) % 5];
      outB = [r2, (c2 + d) % 5];
    } else if (c1 === c2) {
      rule = "col";
      outA = [(r1 + d) % 5, c1];
      outB = [(r2 + d) % 5, c2];
    } else {
      rule = "rect";
      outA = [r1, c2];
      outB = [r2, c1];
    }
    return { a, b, padded, inA: [r1, c1], inB: [r2, c2], rule, outA, outB, out: at(...outA) + at(...outB) };
  });

  return {
    mode,
    error: null,
    input,
    grid,
    keyCount,
    pairs,
    prepared: pairs.map((p) => p.a + p.b).join(""),
    output: pairs.map((p) => p.out).join(""),
  };
}
