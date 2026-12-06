// Hill cipher written by hand (mod 26), recording every intermediate value
// for step-by-step visualization: text→nums, matrix determinant/inverse,
// matrix-vector multiplication, mod 26 reduction, and final cipher output.

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Worked examples from the course lecture and the Hill cipher sheet (C = K·P mod 26).
export const HILL_PRESETS = [
  {
    id: "2x2-sheet",
    label: "2×2 sheet",
    n: 2,
    matrix: [
      [2, 3],
      [3, 6],
    ],
    sample: "ATTACK", // → FKMFIO
  },
  {
    id: "3x3-ciphering",
    label: "3×3 CIPHERING",
    n: 3,
    matrix: [
      [2, 8, 15],
      [7, 4, 17],
      [8, 13, 6],
    ],
    sample: "SAFEMESSAGES", // → HDSIOEYQOCAA
  },
  {
    id: "3x3-lecture",
    label: "3×3 lecture",
    n: 3,
    matrix: [
      [17, 17, 5],
      [21, 18, 21],
      [2, 2, 19],
    ],
    sample: "PAYMOREMONEY", // → LNSHDLEWMTRW
  },
];

export const mod = (x, m = 26) => ((x % m) + m) % m;

export function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function modInverse(a, m = 26) {
  const v = mod(a, m);
  for (let x = 1; x < m; x++) {
    if ((v * x) % m === 1) return x;
  }
  return null;
}

export function determinant(M) {
  const n = M.length;
  if (n === 2) {
    return M[0][0] * M[1][1] - M[0][1] * M[1][0];
  }
  // 3x3 cofactor expansion along row 0
  const [a, b, c] = M[0];
  const [d, e, f] = M[1];
  const [g, h, i] = M[2];
  return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
}

export function adjugate(M) {
  const n = M.length;
  if (n === 2) {
    return [
      [M[1][1], -M[0][1]],
      [-M[1][0], M[0][0]],
    ];
  }
  // 3x3 transpose of cofactor matrix
  const C = Array.from({ length: 3 }, () => [0, 0, 0]);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const minor = [];
      for (let rr = 0; rr < 3; rr++) {
        if (rr === r) continue;
        const row = [];
        for (let cc = 0; cc < 3; cc++) {
          if (cc === c) continue;
          row.push(M[rr][cc]);
        }
        minor.push(row);
      }
      const det2 = minor[0][0] * minor[1][1] - minor[0][1] * minor[1][0];
      const sign = (r + c) % 2 === 0 ? 1 : -1;
      C[c][r] = sign * det2; // transposed directly
    }
  }
  return C;
}

export function inverseMatrixMod26(M) {
  const det = determinant(M);
  const detMod = mod(det, 26);
  const detInv = modInverse(detMod, 26);
  if (detInv === null) return null;
  const adj = adjugate(M);
  return adj.map((row) => row.map((v) => mod(v * detInv, 26)));
}

export function hillTrace(rawText, keyMatrix, mode = "encrypt") {
  const n = keyMatrix.length;
  const clean = rawText.toUpperCase().replace(/[^A-Z]/g, "");
  const rem = clean.length % n;
  const padCount = clean.length === 0 ? 0 : rem === 0 ? 0 : n - rem;
  const paddedText = clean + "X".repeat(padCount);

  const det = determinant(keyMatrix);
  const detMod26 = mod(det, 26);
  const detGcd = gcd(detMod26, 26);
  const detInv = modInverse(detMod26, 26);
  const invertible = detInv !== null;
  const inverseMatrix = invertible ? inverseMatrixMod26(keyMatrix) : null;

  const isDecrypt = mode === "decrypt";
  const activeMatrix = isDecrypt && invertible ? inverseMatrix : keyMatrix;
  const canRun = !isDecrypt || invertible;

  const chars = Array.from(paddedText, (ch, i) => ({
    ch,
    num: ch.charCodeAt(0) - 65,
    padded: i >= clean.length,
  }));

  const blocks = [];
  for (let b = 0; b < chars.length; b += n) {
    const slice = chars.slice(b, b + n);
    const vec = slice.map((c) => c.num);
    const letters = slice.map((c) => c.ch);
    const rows = [];
    const outVec = [];
    const outLetters = [];

    for (let r = 0; r < n; r++) {
      const terms = [];
      let rawSum = 0;
      for (let c = 0; c < n; c++) {
        const k = activeMatrix[r][c];
        const p = vec[c];
        const prod = k * p;
        rawSum += prod;
        terms.push({ k, p, prod, ch: letters[c] });
      }
      const modVal = mod(rawSum, 26);
      const quotient = Math.floor(rawSum / 26);
      const outChar = ALPHABET[modVal];
      rows.push({ rowIdx: r, terms, rawSum, quotient, modVal, outChar });
      outVec.push(modVal);
      outLetters.push(outChar);
    }

    blocks.push({
      index: blocks.length,
      letters,
      vec,
      rows,
      outVec,
      outLetters,
    });
  }

  const output = canRun ? blocks.map((b) => b.outLetters.join("")).join("") : "NON-INVERTIBLE KEY";

  return {
    mode,
    n,
    clean,
    paddedText,
    padCount,
    chars,
    keyMatrix,
    activeMatrix,
    det,
    detMod26,
    detGcd,
    detInv,
    invertible,
    inverseMatrix,
    canRun,
    blocks,
    output,
  };
}
