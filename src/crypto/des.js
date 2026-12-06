// DES (FIPS 46-3) written by hand so every single intermediate step —
// IP, PC-1, 16 round subkeys, E-box, XOR, S1..S8 lookups, P-box, 16 Feistel
// rounds, final 32-bit swap, and FP — can be animated live.

// Initial Permutation (IP): 64 -> 64 (1-indexed positions)
export const IP = [
  58, 50, 42, 34, 26, 18, 10, 2,
  60, 52, 44, 36, 28, 20, 12, 4,
  62, 54, 46, 38, 30, 22, 14, 6,
  64, 56, 48, 40, 32, 24, 16, 8,
  57, 49, 41, 33, 25, 17, 9, 1,
  59, 51, 43, 35, 27, 19, 11, 3,
  61, 53, 45, 37, 29, 21, 13, 5,
  63, 55, 47, 39, 31, 23, 15, 7,
];

// Final Permutation (FP = IP^-1): 64 -> 64
export const FP = [
  40, 8, 48, 16, 56, 24, 64, 32,
  39, 7, 47, 15, 55, 23, 63, 31,
  38, 6, 46, 14, 54, 22, 62, 30,
  37, 5, 45, 13, 53, 21, 61, 29,
  36, 4, 44, 12, 52, 20, 60, 28,
  35, 3, 43, 11, 51, 19, 59, 27,
  34, 2, 42, 10, 50, 18, 58, 26,
  33, 1, 41, 9, 49, 17, 57, 25,
];

// Permuted Choice 1 (PC-1): 64 -> 56 (drops parity bits 8, 16, ..., 64)
export const PC1 = [
  57, 49, 41, 33, 25, 17, 9,
  1, 58, 50, 42, 34, 26, 18,
  10, 2, 59, 51, 43, 35, 27,
  19, 11, 3, 60, 52, 44, 36,
  63, 55, 47, 39, 31, 23, 15,
  7, 62, 54, 46, 38, 30, 22,
  14, 6, 61, 53, 45, 37, 29,
  21, 13, 5, 28, 20, 12, 4,
];

// Permuted Choice 2 (PC-2): 56 -> 48
export const PC2 = [
  14, 17, 11, 24, 1, 5,
  3, 28, 15, 6, 21, 10,
  23, 19, 12, 4, 26, 8,
  16, 7, 27, 20, 13, 2,
  41, 52, 31, 37, 47, 55,
  30, 40, 51, 45, 33, 48,
  44, 49, 39, 56, 34, 53,
  46, 42, 50, 36, 29, 32,
];

// Left circular shift schedule per round (1..16)
export const SHIFTS = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1];

// Expansion table (E): 32 -> 48
export const E = [
  32, 1, 2, 3, 4, 5,
  4, 5, 6, 7, 8, 9,
  8, 9, 10, 11, 12, 13,
  12, 13, 14, 15, 16, 17,
  16, 17, 18, 19, 20, 21,
  20, 21, 22, 23, 24, 25,
  24, 25, 26, 27, 28, 29,
  28, 29, 30, 31, 32, 1,
];

// Permutation (P): 32 -> 32
export const P = [
  16, 7, 20, 21, 29, 12, 28, 17,
  1, 15, 23, 26, 5, 18, 31, 10,
  2, 8, 24, 14, 32, 27, 3, 9,
  19, 13, 30, 6, 22, 11, 4, 25,
];

// Standard DES S-Boxes S1..S8 (each 4 rows × 16 columns)
export const SBOXES = [
  [
    [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7],
    [0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8],
    [4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0],
    [15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13],
  ],
  [
    [15, 1, 8, 14, 6, 11, 3, 4, 9, 7, 2, 13, 12, 0, 5, 10],
    [3, 13, 4, 7, 15, 2, 8, 14, 12, 0, 1, 10, 6, 9, 11, 5],
    [0, 14, 7, 11, 10, 4, 13, 1, 5, 8, 12, 6, 9, 3, 2, 15],
    [13, 8, 10, 1, 3, 15, 4, 2, 11, 6, 7, 12, 0, 5, 14, 9],
  ],
  [
    [10, 0, 9, 14, 6, 3, 15, 5, 1, 13, 12, 7, 11, 4, 2, 8],
    [13, 7, 0, 9, 3, 4, 6, 10, 2, 8, 5, 14, 12, 11, 15, 1],
    [13, 6, 4, 9, 8, 15, 3, 0, 11, 1, 2, 12, 5, 10, 14, 7],
    [1, 10, 13, 0, 6, 9, 8, 7, 4, 15, 14, 3, 11, 5, 2, 12],
  ],
  [
    [7, 13, 14, 3, 0, 6, 9, 10, 1, 2, 8, 5, 11, 12, 4, 15],
    [13, 8, 11, 5, 6, 15, 0, 3, 4, 7, 2, 12, 1, 10, 14, 9],
    [10, 6, 9, 0, 12, 11, 7, 13, 15, 1, 3, 14, 5, 2, 8, 4],
    [3, 15, 0, 6, 10, 1, 13, 8, 9, 4, 5, 11, 12, 7, 2, 14],
  ],
  [
    [2, 12, 4, 1, 7, 10, 11, 6, 8, 5, 3, 15, 13, 0, 14, 9],
    [14, 11, 2, 12, 4, 7, 13, 1, 5, 0, 15, 10, 3, 9, 8, 6],
    [4, 2, 1, 11, 10, 13, 7, 8, 15, 9, 12, 5, 6, 3, 0, 14],
    [11, 8, 12, 7, 1, 14, 2, 13, 6, 15, 0, 9, 10, 4, 5, 3],
  ],
  [
    [12, 1, 10, 15, 9, 2, 6, 8, 0, 13, 3, 4, 14, 7, 5, 11],
    [10, 15, 4, 2, 7, 12, 9, 5, 6, 1, 13, 14, 0, 11, 3, 8],
    [9, 14, 15, 5, 2, 8, 12, 3, 7, 0, 4, 10, 1, 13, 11, 6],
    [4, 3, 2, 12, 9, 5, 15, 10, 11, 14, 1, 7, 6, 0, 8, 13],
  ],
  [
    [4, 11, 2, 14, 15, 0, 8, 13, 3, 12, 9, 7, 5, 10, 6, 1],
    [13, 0, 11, 7, 4, 9, 1, 10, 14, 3, 5, 12, 2, 15, 8, 6],
    [1, 4, 11, 13, 12, 3, 7, 14, 10, 15, 6, 8, 0, 5, 9, 2],
    [6, 11, 13, 8, 1, 4, 10, 7, 9, 5, 0, 15, 14, 2, 3, 12],
  ],
  [
    [13, 2, 8, 4, 6, 15, 11, 1, 10, 9, 3, 14, 5, 0, 12, 7],
    [1, 15, 13, 8, 10, 3, 7, 4, 12, 5, 6, 11, 0, 14, 9, 2],
    [7, 11, 4, 1, 9, 12, 14, 2, 0, 6, 10, 13, 15, 3, 5, 8],
    [2, 1, 14, 7, 4, 10, 8, 13, 15, 12, 9, 0, 3, 5, 6, 11],
  ],
];

export const DES_PRESETS = [
  {
    id: "fips",
    label: "FIPS vector",
    format: "hex",
    block: "0123456789ABCDEF",
    key: "133457799BBCDFF1",
  },
  {
    id: "ascii",
    label: "ASCII text",
    format: "ascii",
    block: "CRYPTO!!",
    key: "SECRET88",
  },
  {
    id: "zeros",
    label: "all zeros",
    format: "hex",
    block: "0000000000000000",
    key: "0000000000000000",
  },
];

// ---------- bit helpers ----------
export function permute(bits, table) {
  return table.map((pos) => bits[pos - 1]);
}

export function xorBits(a, b) {
  return a.map((bit, i) => bit ^ b[i]);
}

export function rotLeft(bits, n) {
  return [...bits.slice(n), ...bits.slice(0, n)];
}

export function bytesToBits(bytes) {
  const bits = [];
  for (let i = 0; i < 8; i++) {
    const b = bytes[i] ?? 0;
    for (let j = 7; j >= 0; j--) {
      bits.push((b >> j) & 1);
    }
  }
  return bits;
}

export function bitsToHex(bits) {
  let out = "";
  for (let i = 0; i < bits.length; i += 4) {
    const nib = (bits[i] << 3) | (bits[i + 1] << 2) | (bits[i + 2] << 1) | bits[i + 3];
    out += nib.toString(16);
  }
  return out.toUpperCase();
}

export function bitsToAscii(bits) {
  let out = "";
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    out += v >= 32 && v < 127 ? String.fromCharCode(v) : "·";
  }
  return out;
}

// ASCII text → bytes. Unprintable bytes are written as \xHH escapes (e.g. "\x01#Eg"),
// so any 8-byte block can be shown and typed as text.
export function asciiToBytes(text) {
  const out = [];
  for (let i = 0; i < text.length; ) {
    const esc = /^\\x([0-9a-fA-F]{2})/.exec(text.slice(i));
    if (esc) {
      out.push(parseInt(esc[1], 16));
      i += 4;
    } else {
      const cp = text.codePointAt(i);
      const ch = String.fromCodePoint(cp);
      out.push(...new TextEncoder().encode(ch));
      i += ch.length;
    }
  }
  return out;
}

// Bytes → ASCII text with \xHH escapes for unprintable bytes and "\". Trailing zero bytes
// are dropped because asciiToBytes pads with zeros anyway.
export function bytesToAscii(bytes) {
  let end = bytes.length;
  while (end > 0 && bytes[end - 1] === 0) end--;
  return Array.from(bytes.slice(0, end), (b) =>
    b >= 32 && b <= 126 && b !== 92 ? String.fromCharCode(b) : `\\x${b.toString(16).toUpperCase().padStart(2, "0")}`,
  ).join("");
}

// 8 bytes → text in the given format ("hex" or "ascii" with \xHH escapes)
export function formatBlock64(bytes, format) {
  return format === "hex"
    ? Array.from(bytes, (b) => b.toString(16).toUpperCase().padStart(2, "0")).join("")
    : bytesToAscii(bytes);
}

export function parseBlock64(input, format = "hex") {
  const bytes = new Uint8Array(8);
  if (format === "hex") {
    const clean = input.replace(/[^0-9a-fA-F]/g, "").padEnd(16, "0").slice(0, 16);
    for (let i = 0; i < 8; i++) {
      bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    }
  } else {
    const enc = asciiToBytes(input);
    for (let i = 0; i < 8; i++) {
      bytes[i] = i < enc.length ? enc[i] : 0;
    }
  }
  return bytes;
}

// ---------- full DES trace ----------
export function desTrace(blockBytes, keyBytes, mode = "encrypt") {
  const inputBits = bytesToBits(blockBytes);
  const keyBits = bytesToBits(keyBytes);

  // Key Schedule: 64 -> PC-1 -> C0, D0 (28 bits each) -> 16 shifted pairs -> PC-2 -> K1..K16
  const pc1Bits = permute(keyBits, PC1);
  let C = pc1Bits.slice(0, 28);
  let D = pc1Bits.slice(28, 56);
  const C0 = [...C];
  const D0 = [...D];

  const keySchedule = [];
  for (let r = 0; r < 16; r++) {
    const shift = SHIFTS[r];
    C = rotLeft(C, shift);
    D = rotLeft(D, shift);
    const CD = [...C, ...D];
    const subkey48 = permute(CD, PC2);
    keySchedule.push({
      round: r + 1,
      shift,
      C: [...C],
      D: [...D],
      subkey48,
      subkeyHex: bitsToHex(subkey48),
    });
  }

  // Initial Permutation
  const ipBits = permute(inputBits, IP);
  let L = ipBits.slice(0, 32);
  let R = ipBits.slice(32, 64);
  const L0 = [...L];
  const R0 = [...R];

  // 16 Feistel rounds (reverse key order for decrypt)
  const rounds = [];
  for (let r = 0; r < 16; r++) {
    const keyIdx = mode === "decrypt" ? 15 - r : r;
    const keyEntry = keySchedule[keyIdx];
    const subkey = keyEntry.subkey48;

    const L_in = [...L];
    const R_in = [...R];

    const expanded48 = permute(R_in, E);
    const xor48 = xorBits(expanded48, subkey);

    const sboxLookups = [];
    const sboxOut32 = [];
    for (let b = 0; b < 8; b++) {
      const chunk = xor48.slice(b * 6, b * 6 + 6);
      const row = (chunk[0] << 1) | chunk[5];
      const col = (chunk[1] << 3) | (chunk[2] << 2) | (chunk[3] << 1) | chunk[4];
      const val = SBOXES[b][row][col];
      const out4 = [(val >> 3) & 1, (val >> 2) & 1, (val >> 1) & 1, val & 1];
      sboxLookups.push({ box: b + 1, chunk, row, col, val, out4 });
      sboxOut32.push(...out4);
    }

    const pOut32 = permute(sboxOut32, P);
    const L_out = [...R_in];
    const R_out = xorBits(L_in, pOut32);

    rounds.push({
      r,
      roundNum: r + 1,
      keyNum: keyEntry.round,
      subkey,
      subkeyHex: keyEntry.subkeyHex,
      L_in,
      R_in,
      expanded48,
      xor48,
      sboxLookups,
      sboxOut32,
      pOut32,
      L_out,
      R_out,
      L_inHex: bitsToHex(L_in),
      R_inHex: bitsToHex(R_in),
      pOutHex: bitsToHex(pOut32),
      L_outHex: bitsToHex(L_out),
      R_outHex: bitsToHex(R_out),
    });

    L = L_out;
    R = R_out;
  }

  // Final 32-bit swap: R16 || L16, then FP
  const preOutput64 = [...R, ...L];
  const fpBits = permute(preOutput64, FP);

  return {
    mode,
    inputBytes: Array.from(blockBytes),
    keyBytes: Array.from(keyBytes),
    inputBits,
    inputHex: bitsToHex(inputBits),
    keyBits,
    keyHex: bitsToHex(keyBits),
    pc1Bits,
    C0,
    D0,
    keySchedule,
    ipBits,
    L0,
    R0,
    rounds,
    L16: L,
    R16: R,
    preOutput64,
    fpBits,
    outputHex: bitsToHex(fpBits),
    outputAscii: bitsToAscii(fpBits),
  };
}
