import { ALPHABET, mod } from "../mod26";

// Shared helpers for the classical ciphers. Each `*Trace` function in this folder
// returns every intermediate value the visualizer needs, plus `input`, `output`,
// `mode` and `error` (a message string when the key can't be used, otherwise null).

export const onlyLetters = (s) => s.toUpperCase().replace(/[^A-Z]/g, "");
export const toNum = (ch) => ch.charCodeAt(0) - 65;
export const toChar = (n) => ALPHABET[mod(n)];
