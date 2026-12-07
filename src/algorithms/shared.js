import SceneResult from "../components/SceneResult";
import { stepMs } from "../scenes/util";

// Small helpers shared by the cipher entries (*/cipher.js).

// Input cleaners for key boxes: keep only letters / digits / printable ascii, up to `max`
export const letters = (max) => (v) => v.toUpperCase().replace(/[^A-Z]/g, "").slice(0, max);
export const digits = (max) => (v) => v.replace(/\D/g, "").slice(0, max);
export const ascii = (max) => (v) => v.replace(/[^\x20-\x7e]/g, "").slice(0, max);

export const isDec = (mode) => mode === "decrypt";

// Scene length for one step per letter
export const perLetter = (n) => Math.max(1, n) * stepMs(n);

// The closing "plaintext / ciphertext" scene used by the classical ciphers
export const result = (t) => ({
  id: "result",
  label: isDec(t.mode) ? "plaintext" : "ciphertext",
  dur: 4200,
  View: SceneResult,
});
