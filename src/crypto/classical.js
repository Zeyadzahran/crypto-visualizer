// Classical ciphers written by hand. Each `*Trace` function returns every
// intermediate value the visualizer needs, plus `input`, `output`, `mode`
// and `error` (a message string when the key can't be used, otherwise null).

import { ALPHABET, mod, modInverse } from "./hill";

export const onlyLetters = (s) => s.toUpperCase().replace(/[^A-Z]/g, "");
export const toNum = (ch) => ch.charCodeAt(0) - 65;
export const toChar = (n) => ALPHABET[mod(n)];

// ---------- Affine: E(x) = (a·x + b) mod 26, D(y) = a⁻¹·(y − b) mod 26 ----------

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

// ---------- Monoalphabetic: the key is a permutation of the alphabet ----------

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

// ---------- Vigenère: shift each letter by the matching key letter ----------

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

// ---------- Vernam: XOR each letter's 5-bit code (A=0 … Z=25) with the key's ----------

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

// ---------- Playfair: 5×5 keyword grid, encrypt letter pairs ----------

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

// ---------- Transposition ciphers ----------
// Both are described as a grid of cells plus two orders:
// `fillOrder` (how input letters go into the grid) and `readOrder` (how output is read out).
// Input letter k goes to cell fillOrder[k]; output letter k comes from cell readOrder[k].

function gridTrace({ mode, input, cells, writeOrder, scrambleOrder, extra }) {
  const dec = mode === "decrypt";
  const fillOrder = dec ? scrambleOrder : writeOrder;
  const readOrder = dec ? writeOrder : scrambleOrder;
  const chars = [...input];
  fillOrder.forEach((cellIdx, k) => {
    cells[cellIdx].ch = chars[k];
  });
  return {
    mode,
    error: null,
    input,
    cells,
    fillOrder,
    readOrder,
    output: readOrder.map((i) => cells[i].ch).join(""),
    ...extra,
  };
}

// Rail fence: write in a zigzag across `rails` rows, read row by row.
export function railFenceTrace(text, rails, mode = "encrypt") {
  const input = onlyLetters(text);
  const n = input.length;
  const cycle = 2 * (rails - 1);
  const cells = Array.from({ length: n }, (_, c) => {
    const k = c % cycle;
    return { r: k < rails ? k : cycle - k, c, ch: "" };
  });
  const zigzag = cells.map((_, i) => i);
  const byRail = [...zigzag].sort((i, j) => cells[i].r - cells[j].r || i - j);
  return gridTrace({
    mode,
    input,
    cells,
    writeOrder: zigzag,
    scrambleOrder: byRail,
    extra: { rows: rails, cols: n, zigzag: true },
  });
}

// The key lists the columns in the order they are read, as in the lecture:
// key 3421567 → read column 3 first, then 4, 2, 1, 5, 6, 7.
// Returns colsByRank (0-based columns in read order) and rank (when each column is read, 1-based),
// or null when the key isn't a permutation of 1..n.
export function keyOrder(key) {
  const colsByRank = [...key].map((d) => Number(d) - 1);
  const valid = [...colsByRank].sort((a, b) => a - b).every((c, i) => c === i);
  if (!valid) return null;
  const rank = [];
  colsByRank.forEach((col, r) => {
    rank[col] = r + 1;
  });
  return { rank, colsByRank };
}

// Row transposition: write rows under the key, read columns in key order.
// A short last row is padded with X, Y, Z (like "two am xyz" in the lecture).
export function rowTransTrace(text, keyText, mode = "encrypt") {
  const key = keyText.replace(/\D/g, "");
  const order = keyOrder(key);
  if (key.length < 2 || !order) {
    const nums = Array.from({ length: Math.max(2, key.length) }, (_, i) => i + 1).join("");
    return { mode, error: `the key must use each column number once, like ${nums} in some order`, input: onlyLetters(text), output: "" };
  }
  const cols = key.length;
  const letters = onlyLetters(text);
  const rows = Math.ceil(letters.length / cols); // 0 rows (nothing to draw) for an empty message
  const padText = "XYZ".repeat(3).slice(0, rows * cols - letters.length);
  const input = letters + padText;
  const { rank, colsByRank } = order;
  const cells = Array.from({ length: rows * cols }, (_, i) => ({
    r: Math.floor(i / cols),
    c: i % cols,
    ch: "",
    pad: false,
  }));
  const byRows = cells.map((_, i) => i);
  const byColumns = colsByRank.flatMap((c) => Array.from({ length: rows }, (_, r) => r * cols + c));
  const trace = gridTrace({
    mode,
    input,
    cells,
    writeOrder: byRows,
    scrambleOrder: byColumns,
    extra: { rows, cols, key, rank, colsByRank, padText },
  });
  // mark the padding letters (they sit at the end of whatever we filled in)
  const fillOrder = trace.fillOrder;
  for (let k = letters.length; k < input.length; k++) cells[fillOrder[k]].pad = true;
  return trace;
}
