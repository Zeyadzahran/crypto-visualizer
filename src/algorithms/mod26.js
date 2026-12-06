// Letter ↔ number arithmetic shared by the classical ciphers and Hill (A = 0 … Z = 25).
// The classical cipher files (affine/affine.js, mono/mono.js, …) each export a `*Trace` function that
// returns every intermediate value the visualizer needs, plus `input`, `output`, `mode`
// and `error` (a message string when the key can't be used, otherwise null).

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Remainder that is never negative: mod(-3) = 23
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

// The x with a·x ≡ 1 (mod m), or null when a and m share a factor
export function modInverse(a, m = 26) {
  const v = mod(a, m);
  for (let x = 1; x < m; x++) {
    if ((v * x) % m === 1) return x;
  }
  return null;
}

// Keep only A–Z, uppercased: "Hi there!" → "HITHERE"
export const onlyLetters = (s) => s.toUpperCase().replace(/[^A-Z]/g, "");
export const toNum = (ch) => ch.charCodeAt(0) - 65;
export const toChar = (n) => ALPHABET[mod(n)];
