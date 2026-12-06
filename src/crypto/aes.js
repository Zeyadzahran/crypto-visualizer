// AES-128 written by hand (FIPS 197), one 16-byte block, recording every
// intermediate state for the visualizer. The state is 16 bytes in column order:
// byte k sits at row k % 4, column floor(k / 4).

// ---------- GF(2^8) math and the S-box ----------

// Multiply two bytes in GF(2^8) with the AES polynomial x^8 + x^4 + x^3 + x + 1.
export function gmul(a, b) {
  let p = 0;
  for (let i = 0; i < 8; i++) {
    if (b & 1) p ^= a;
    const hi = a & 0x80;
    a = (a << 1) & 0xff;
    if (hi) a ^= 0x1b;
    b >>= 1;
  }
  return p;
}

const rotl8 = (x, s) => ((x << s) | (x >> (8 - s))) & 0xff;

// S-box = multiplicative inverse in GF(2^8), then a fixed affine transform.
export const SBOX = Array.from({ length: 256 }, (_, a) => {
  let inv = 0;
  for (let b = 1; b < 256 && a; b++) {
    if (gmul(a, b) === 1) {
      inv = b;
      break;
    }
  }
  return inv ^ rotl8(inv, 1) ^ rotl8(inv, 2) ^ rotl8(inv, 3) ^ rotl8(inv, 4) ^ 0x63;
});
export const INV_SBOX = [];
SBOX.forEach((s, i) => {
  INV_SBOX[s] = i;
});

export const RCON = [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36];
export const MIX = [
  [2, 3, 1, 1],
  [1, 2, 3, 1],
  [1, 1, 2, 3],
  [3, 1, 1, 2],
];
export const INV_MIX = [
  [14, 11, 13, 9],
  [9, 14, 11, 13],
  [13, 9, 14, 11],
  [11, 13, 9, 14],
];

export const hex2 = (b) => b.toString(16).toUpperCase().padStart(2, "0");
export const toHex = (bytes) => bytes.map(hex2).join("");

// ---------- the four round operations ----------

const subBytes = (s, box) => s.map((b) => box[b]);
// row r moves r places left (encrypt) or right (decrypt)
const shiftRows = (s, dir) => s.map((_, k) => s[((Math.floor(k / 4) + dir * (k % 4) + 4) % 4) * 4 + (k % 4)]);
const mixColumns = (s, m) =>
  s.map((_, k) => {
    const c = Math.floor(k / 4);
    const r = k % 4;
    return m[r].reduce((acc, coef, i) => acc ^ gmul(coef, s[c * 4 + i]), 0);
  });
const addRoundKey = (s, key) => s.map((b, k) => b ^ key[k]);

// ---------- key expansion ----------

// 44 four-byte words; every 4th word goes through g = SubWord(RotWord(w)) ⊕ Rcon.
export function expandKey(key) {
  const words = [];
  const steps = [];
  for (let i = 0; i < 4; i++) words.push(key.slice(i * 4, i * 4 + 4));
  for (let i = 4; i < 44; i++) {
    const prev = words[i - 1];
    let temp = prev;
    let step = { i, prev, back: words[i - 4] };
    if (i % 4 === 0) {
      const rot = [...prev.slice(1), prev[0]];
      const sub = rot.map((b) => SBOX[b]);
      const rcon = RCON[i / 4 - 1];
      temp = [sub[0] ^ rcon, ...sub.slice(1)];
      step = { ...step, rot, sub, rcon, g: temp };
    }
    const w = temp.map((b, k) => b ^ words[i - 4][k]);
    words.push(w);
    steps.push({ ...step, w });
  }
  const roundKeys = Array.from({ length: 11 }, (_, r) => words.slice(r * 4, r * 4 + 4).flat());
  return { words, steps, roundKeys };
}

// Text → 16 bytes (UTF-8, cut at 16, padded with zero bytes).
export function textBytes(text) {
  const bytes = [...new TextEncoder().encode(text)].slice(0, 16);
  while (bytes.length < 16) bytes.push(0);
  return bytes;
}

// Hex → 16 bytes (non-hex ignored, padded with zeros).
export function hexBytes(hex) {
  const clean = hex.replace(/[^0-9a-fA-F]/g, "").slice(0, 32).padEnd(32, "0");
  return Array.from({ length: 16 }, (_, i) => parseInt(clean.slice(i * 2, i * 2 + 2), 16));
}

// Bytes → readable text when every byte is printable (zero padding trimmed), else null.
export function printable(bytes) {
  let end = bytes.length;
  while (end > 0 && bytes[end - 1] === 0) end--;
  const body = bytes.slice(0, end);
  return body.every((b) => b >= 32 && b <= 126) ? String.fromCharCode(...body) : null;
}

// Full trace. `rounds[i].ops` lists each operation with the state before and after.
export function aesTrace(message, keyText, mode = "encrypt") {
  const dec = mode === "decrypt";
  const input = dec ? hexBytes(message) : textBytes(message);
  const keyBytes = textBytes(keyText);
  const { words, steps: keySteps, roundKeys } = expandKey(keyBytes);
  const op = (name, before, after, extra = {}) => ({ name, before, after, ...extra });

  const firstKey = dec ? 10 : 0;
  let s = addRoundKey(input, roundKeys[firstKey]);
  const initial = op("AddRoundKey", input, s, { key: roundKeys[firstKey], keyIndex: firstKey });

  const rounds = [];
  for (let r = 1; r <= 10; r++) {
    const ops = [];
    const push = (name, next, extra) => {
      ops.push(op(name, s, next, extra));
      s = next;
    };
    const k = dec ? 10 - r : r;
    if (!dec) {
      push("SubBytes", subBytes(s, SBOX));
      push("ShiftRows", shiftRows(s, 1));
      if (r < 10) push("MixColumns", mixColumns(s, MIX));
      push("AddRoundKey", addRoundKey(s, roundKeys[k]), { key: roundKeys[k], keyIndex: k });
    } else {
      push("InvShiftRows", shiftRows(s, -1));
      push("InvSubBytes", subBytes(s, INV_SBOX));
      push("AddRoundKey", addRoundKey(s, roundKeys[k]), { key: roundKeys[k], keyIndex: k });
      if (r < 10) push("InvMixColumns", mixColumns(s, INV_MIX));
    }
    rounds.push({ round: r, ops, state: s });
  }

  const outHex = toHex(s);
  const text = printable(s);
  // a ciphertext block is exactly 16 bytes; don't quietly fill a short one with zeros
  const hexLen = message.replace(/[^0-9a-fA-F]/g, "").length;
  const error = dec && hexLen !== 32 ? `a ciphertext block is 32 hex digits (16 bytes) — you have ${hexLen}` : null;
  return {
    mode,
    error,
    input,
    inputText: message,
    keyBytes,
    words,
    keySteps,
    roundKeys,
    initial,
    rounds,
    outputBytes: s,
    outputHex: outHex,
    output: dec ? (text ?? outHex) : outHex,
  };
}
