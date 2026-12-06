import { aesTrace, printable } from "./aes";
import SceneAesFirstKey from "./SceneAesFirstKey";
import SceneAesKeys from "./SceneAesKeys";
import SceneAesOut from "./SceneAesOut";
import SceneAesRound1 from "./SceneAesRound1";
import SceneAesRounds from "./SceneAesRounds";
import SceneAesState from "./SceneAesState";
import { AES_KEYS_MS } from "./pacing";
import { ascii, isDec } from "../shared";

export const aes = {
  id: "aes",
  group: "modern",
  title: "AES-128",
  sample: "Two One Nine Two",
  maxChars: (mode) => (isDec(mode) ? 32 : 16),
  cleanMessage: (v, { max, mode }) => (isDec(mode) ? v.toUpperCase().replace(/[^0-9A-F]/g, "") : ascii(16)(v)).slice(0, max),
  placeholder: (mode) => (isDec(mode) ? "32 HEX DIGITS" : "UP TO 16 CHARACTERS"),
  resultLabel: (mode) => (isDec(mode) ? "plain" : "cipher hex"),
  keys: [{ name: "key", label: "key (16 chars)", initial: "Thats my Kung Fu", clean: ascii(16), width: 180 }],
  trace: (msg, k, mode) => aesTrace(msg, k.key, mode),
  // decrypted bytes go back to encrypt as text, so only when they are printable
  swapInput: (t) => (isDec(t.mode) ? printable(t.outputBytes) || null : t.outputHex),
  scenes: (t) => [
    { id: "state", label: isDec(t.mode) ? "hex → state" : "text → state", dur: 4200, View: SceneAesState },
    { id: "keys", label: "key expansion", dur: AES_KEYS_MS, View: SceneAesKeys },
    { id: "first", label: `add round key K${isDec(t.mode) ? 10 : 0}`, dur: 4200, View: SceneAesFirstKey },
    { id: "round1", label: "round 1 x-ray", dur: 4 * 4500, View: SceneAesRound1 },
    { id: "rounds", label: "10 rounds", dur: 10 * 1300, View: SceneAesRounds },
    { id: "out", label: isDec(t.mode) ? "plaintext" : "ciphertext", dur: 4200, View: SceneAesOut },
  ],
  stages: ["state", "key schedule", "sub · shift", "mix · key", "10 rounds"],
  preview: "round1",
};
