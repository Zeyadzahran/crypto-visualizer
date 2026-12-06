import { sha256Trace } from "./sha256";
import SceneBits from "./SceneBits";
import SceneHash from "./SceneHash";
import ScenePad from "./ScenePad";
import SceneRounds from "./SceneRounds";
import SceneWords from "./SceneWords";
import ShaPreview from "./ShaPreview";
import { roundStart, wordStart } from "./pacing";

const utf8 = (text) => new TextEncoder().encode(text);

// SHA-256 keeps the message inside one 512-bit block: 55 bytes + 1 + 8 length bytes = 64
const SHA_MAX_BYTES = 55;

export const sha256 = {
  id: "sha256",
  group: "modern",
  title: "SHA-256",
  sample: "abc",
  modes: false,
  maxChars: SHA_MAX_BYTES,
  cleanMessage: (raw, { prev }) => (utf8(raw).length <= SHA_MAX_BYTES ? raw : prev),
  countLabel: (msg) => `${utf8(msg).length}/${SHA_MAX_BYTES} bytes`,
  placeholder: () => "type anything",
  resultLabel: () => "hash",
  keys: [],
  trace: (msg) => {
    const t = sha256Trace(utf8(msg));
    return { ...t, mode: "encrypt", output: t.hash };
  },
  scenes: () => [
    { id: "bits", label: "text → bits", dur: 3500, View: SceneBits },
    { id: "pad", label: "pad to 512", dur: 4500, View: ScenePad },
    { id: "words", label: "16 → 64 words", dur: wordStart(48) + 600, View: SceneWords },
    { id: "rounds", label: "64 rounds", dur: roundStart(64) + 600, View: SceneRounds },
    { id: "hash", label: "add → hash", dur: 4500, View: SceneHash },
  ],
  // pause on the end of each round (new a…h in place) so two rounds can be compared
  steps: (tl) => {
    const rounds = tl.scenes.find((s) => s.id === "rounds");
    return { name: "round", times: Array.from({ length: 64 }, (_, r) => rounds.start + roundStart(r + 1) - 1) };
  },
  stages: ["bits", "pad 512", "64 words", "64 rounds", "hash"],
  Preview: ShaPreview,
};
