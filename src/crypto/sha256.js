// SHA-256 written by hand (FIPS 180-4), so we can record every intermediate
// step and show it in the visualizer. A library only gives the final hash.
//
// All math is on 32-bit unsigned words. `>>> 0` forces a JS number back to
// an unsigned 32-bit value, so additions wrap around mod 2^32 like the spec says.

// First 32 bits of the fractional parts of the cube roots of the first 64 primes.
export const K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

// Initial hash values: first 32 bits of the fractional parts of the square roots of the first 8 primes.
export const H0 = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
];

// ---------- the small bit functions ----------
export const rotr = (x, n) => ((x >>> n) | (x << (32 - n))) >>> 0; // rotate right
export const shr = (x, n) => x >>> n; // shift right

// Used in the message schedule
export const sigma0 = (x) => (rotr(x, 7) ^ rotr(x, 18) ^ shr(x, 3)) >>> 0;
export const sigma1 = (x) => (rotr(x, 17) ^ rotr(x, 19) ^ shr(x, 10)) >>> 0;

// Used in the compression rounds
export const Sigma0 = (x) => (rotr(x, 2) ^ rotr(x, 13) ^ rotr(x, 22)) >>> 0;
export const Sigma1 = (x) => (rotr(x, 6) ^ rotr(x, 11) ^ rotr(x, 25)) >>> 0;
export const Ch = (e, f, g) => ((e & f) ^ (~e & g)) >>> 0; // "choose": e picks f or g bit by bit
export const Maj = (a, b, c) => ((a & b) ^ (a & c) ^ (b & c)) >>> 0; // "majority" of a, b, c

const add = (...xs) => xs.reduce((s, x) => (s + x) >>> 0, 0);

// ---------- step 1: padding ----------
// message + one "1" bit + zeros + 64-bit length  →  a multiple of 512 bits
export function pad(bytes) {
  const bitLength = bytes.length * 8;
  const zeroBits = (((448 - (bitLength + 1)) % 512) + 512) % 512;
  const totalBytes = (bitLength + 1 + zeroBits + 64) / 8;

  const padded = new Uint8Array(totalBytes);
  padded.set(bytes);
  padded[bytes.length] = 0x80; // 10000000: the "1" bit followed by 7 zero bits

  // Length in bits as a 64-bit big-endian number in the last 8 bytes
  const view = new DataView(padded.buffer);
  view.setUint32(totalBytes - 8, Math.floor(bitLength / 2 ** 32));
  view.setUint32(totalBytes - 4, bitLength >>> 0);

  return { padded, bitLength, zeroBits };
}

// ---------- full hash with a trace of every step ----------
export function sha256Trace(bytes) {
  const { padded, bitLength, zeroBits } = pad(bytes);
  const view = new DataView(padded.buffer);
  const blocks = [];
  let H = [...H0];

  for (let offset = 0; offset < padded.length; offset += 64) {
    // Step 2: message schedule. W0..W15 come straight from the block,
    // W16..W63 are mixed from earlier words.
    const W = [];
    const wInfo = [];
    for (let t = 0; t < 16; t++) {
      W[t] = view.getUint32(offset + t * 4);
      wInfo[t] = null;
    }
    for (let t = 16; t < 64; t++) {
      const s0 = sigma0(W[t - 15]);
      const s1 = sigma1(W[t - 2]);
      W[t] = add(s1, W[t - 7], s0, W[t - 16]);
      wInfo[t] = { s0, s1 };
    }

    // Step 3: 64 compression rounds on the working registers a..h
    let [a, b, c, d, e, f, g, h] = H;
    const rounds = [];
    for (let t = 0; t < 64; t++) {
      const before = [a, b, c, d, e, f, g, h];
      const S1 = Sigma1(e);
      const ch = Ch(e, f, g);
      const temp1 = add(h, S1, ch, K[t], W[t]);
      const S0 = Sigma0(a);
      const maj = Maj(a, b, c);
      const temp2 = add(S0, maj);

      h = g;
      g = f;
      f = e;
      e = add(d, temp1);
      d = c;
      c = b;
      b = a;
      a = add(temp1, temp2);

      rounds.push({ t, before, after: [a, b, c, d, e, f, g, h], S1, ch, temp1, S0, maj, temp2 });
    }

    // Step 4: add the result to the running hash value
    const hIn = H;
    const final = [a, b, c, d, e, f, g, h];
    H = H.map((x, i) => add(x, final[i]));

    blocks.push({
      bytes: padded.slice(offset, offset + 64),
      W,
      wInfo,
      rounds,
      hIn,
      final,
      hOut: H,
    });
  }

  return {
    bytes: Array.from(bytes),
    padded,
    bitLength,
    zeroBits,
    blocks,
    hash: H.map(toHex32).join(""),
  };
}

// ---------- formatting helpers ----------
export const toHex32 = (x) => x.toString(16).padStart(8, "0");
export const toBin32 = (x) => x.toString(2).padStart(32, "0");
export const toBin8 = (x) => x.toString(2).padStart(8, "0");
