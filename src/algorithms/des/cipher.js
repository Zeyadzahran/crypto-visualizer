import { DES_PRESETS, asciiToBytes, desTrace, formatBlock64, parseBlock64 } from "./des";
import DesPreview from "./DesPreview";
import SceneDesF from "./SceneDesF";
import SceneDesFinal from "./SceneDesFinal";
import SceneDesIP from "./SceneDesIP";
import SceneDesKeys from "./SceneDesKeys";
import SceneDesRounds from "./SceneDesRounds";
import { desKeyStart, desRoundStart } from "./pacing";
import { isDec } from "../shared";

// DES block/key text: 16 hex digits, or up to 8 bytes of ascii (\xHH for other bytes)
const desClean = (raw, format, prev) =>
  format === "hex" ? raw.toUpperCase().replace(/[^0-9A-F]/g, "").slice(0, 16) : asciiToBytes(raw).length <= 8 ? raw : prev;

export const des = {
  id: "des",
  group: "modern",
  title: "DES-64",
  sample: DES_PRESETS[0].block,
  maxChars: (mode, k) => (k.format === "hex" ? 16 : 8),
  cleanMessage: (raw, { keys, prev }) => desClean(raw, keys.format, prev),
  countLabel: (msg, k) => (k.format === "hex" ? `${msg.length}/16` : `${asciiToBytes(msg).length}/8 bytes`),
  placeholder: (mode, k) => (k.format === "hex" ? "16 HEX DIGITS" : "8 BYTES, \\xHH FOR OTHERS"),
  resultLabel: (mode) => (isDec(mode) ? "plain hex" : "cipher hex"),
  resultMeta: (t) => `ascii: “${t.outputAscii}”`,
  keys: [
    { name: "format", label: "format", initial: DES_PRESETS[0].format, choices: [["hex", "hex (64b)"], ["ascii", "ascii (8B)"]] },
    { name: "key", label: "key", initial: DES_PRESETS[0].key, clean: (raw, { keys, prev }) => desClean(raw, keys.format, prev), width: 200 },
  ],
  // switching hex ↔ ascii rewrites the block and key so they keep the same bytes
  onKeysChange: (prev, next, drafts) => {
    if (prev.format === next.format) return { keys: next, drafts };
    const convert = (text) => formatBlock64(parseBlock64(text, prev.format), next.format);
    return {
      keys: { ...next, key: convert(prev.key) },
      drafts: Object.fromEntries(Object.entries(drafts).map(([m, text]) => [m, convert(text)])),
    };
  },
  presets: DES_PRESETS.map((p) => ({ id: p.id, label: p.label, message: p.block, keys: { format: p.format, key: p.key } })),
  trace: (msg, k, mode) => {
    const t = desTrace(parseBlock64(msg, k.format), parseBlock64(k.key, k.format), mode);
    return { ...t, error: null, output: t.outputHex };
  },
  swapInput: (t, k) => formatBlock64(parseBlock64(t.outputHex, "hex"), k.format),
  scenes: () => [
    { id: "ip", label: "64-bit + IP", dur: 4600, View: SceneDesIP },
    { id: "keys", label: "16 subkeys", dur: desKeyStart(16) + 500, View: SceneDesKeys },
    { id: "fbox", label: "F-function", dur: 6200, View: SceneDesF },
    { id: "rounds", label: "16 rounds", dur: desRoundStart(16) + 600, View: SceneDesRounds },
    { id: "fp", label: "FP → hex", dur: 4600, View: SceneDesFinal },
  ],
  stages: ["IP", "16 keys", "F-box", "16 rounds", "FP"],
  Preview: DesPreview,
};
