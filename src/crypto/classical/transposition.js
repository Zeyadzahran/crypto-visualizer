import { onlyLetters } from "./letters";

// Transposition ciphers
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
