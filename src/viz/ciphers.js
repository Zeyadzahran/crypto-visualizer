// One entry per algorithm. The page (CipherPage), the router and the home page
// cards all read from this list, so adding an algorithm only needs a `*Trace`
// function (src/crypto/), its scenes, and an entry below.
//
// Entry fields (optional ones marked ?):
//   group        – "modern" or "classical" (default) — where it shows on the home page
//   title, sample – page title and the starting message
//   maxChars     – message length limit, a number or (mode, keys) → number
//   cleanMessage? – (raw, { max, mode, keys, prev }) → allowed message (default: letters A–Z)
//   countLabel?  – (message, keys) → text of the counter next to the input (default "n/max")
//   placeholder? – (mode, keys) → input placeholder text
//   keys         – key inputs, each one of:
//                    text box: { name, label, initial, clean(raw, { keys, prev }), width }
//                    choices:  { name, label, initial, choices: [[value, label], …] }
//                    custom:   { name, initial, Editor } — Editor gets { value, onChange, trace }
//   onKeysChange? – (prevKeys, nextKeys, drafts) → { keys, drafts }, to rewrite inputs when a key changes
//   presets?     – [{ id, label, message, keys }] buttons that load an example
//   trace        – (message, keys, mode) → trace object (`error` set when the input can't be used)
//   scenes       – (trace) → [{ id, label, dur (ms), View }]; View gets { trace, p, local, keys, dur }
//   modes?       – false when there is no encrypt/decrypt (SHA-256, Vernam)
//   swapInput?   – (trace, keys) → output as input for the other mode, or null if it can't be typed there
//   steps?       – (timeline) → { name, times } for the player's ‹ / › step buttons
//   resultLabel?, resultMeta? – (mode) → label and (trace) → extra text for the result line
//   stages       – short labels for the home page card
//   preview / Preview – id of the scene that loops on the home card, or a custom card component
//   resultIn?    – (on the trace) input text to show in the result scene

import { affineTrace } from "../crypto/affine";
import { monoTrace } from "../crypto/mono";
import { playfairTrace } from "../crypto/playfair";
import { railFenceTrace, rowTransTrace } from "../crypto/transposition";
import { vernamTrace } from "../crypto/vernam";
import { vigenereTrace } from "../crypto/vigenere";
import { aesTrace, printable } from "../crypto/aes";
import { sha256Trace } from "../crypto/sha256";
import { DES_PRESETS, asciiToBytes, desTrace, formatBlock64, parseBlock64 } from "../crypto/des";
import { HILL_PRESETS, hillTrace } from "../crypto/hill";
import ShaPreview from "../components/previews/ShaPreview";
import DesPreview from "../components/previews/DesPreview";
import HillPreview from "../components/previews/HillPreview";
import MatrixKeyEditor from "../components/MatrixKeyEditor";
import SceneBits from "./sha/SceneBits";
import ScenePad from "./sha/ScenePad";
import SceneWords from "./sha/SceneWords";
import SceneRounds from "./sha/SceneRounds";
import SceneHash from "./sha/SceneHash";
import { roundStart, wordStart } from "./sha/pacing";
import SceneDesIP from "./des/SceneDesIP";
import SceneDesKeys from "./des/SceneDesKeys";
import SceneDesF from "./des/SceneDesF";
import SceneDesRounds from "./des/SceneDesRounds";
import SceneDesFinal from "./des/SceneDesFinal";
import { desKeyStart, desRoundStart } from "./des/pacing";
import SceneHillNums from "./hill/SceneHillNums";
import SceneHillMatrix from "./hill/SceneHillMatrix";
import SceneHillMultiply from "./hill/SceneHillMultiply";
import SceneHillMod from "./hill/SceneHillMod";
import SceneHillResult from "./hill/SceneHillResult";
import { hillBlockStart } from "./hill/pacing";
import SceneResult from "./classic/SceneResult";
import { SceneAesState } from "./aes/SceneAesState";
import { AES_KEYS_MS, SceneAesKeys } from "./aes/SceneAesKeys";
import { SceneAesFirstKey, SceneAesRound1, SceneAesRounds } from "./aes/SceneAesRounds";
import { SceneAesOut } from "./aes/SceneAesOut";
import { stepMs } from "./util";
import { SceneAffineKey, SceneAffineSteps } from "./classic/affine";
import { SceneMonoAlphabet, SceneMonoSwap } from "./classic/mono";
import { SceneVigKey, SceneVigTable } from "./classic/vigenere";
import { SceneVernamBits, SceneVernamUndo, SceneVernamXor } from "./classic/vernam";
import { ScenePfGrid, ScenePfPairs, ScenePfRules } from "./classic/playfair";
import { SceneGridFill, SceneGridRead } from "./classic/transposition";

const letters = (max) => (v) => v.toUpperCase().replace(/[^A-Z]/g, "").slice(0, max);
const digits = (max) => (v) => v.replace(/\D/g, "").slice(0, max);
const dec = (t) => t.mode === "decrypt";
const result = (t) => ({ id: "result", label: dec(t) ? "plaintext" : "ciphertext", dur: 4200, View: SceneResult });
const perLetter = (n) => Math.max(1, n) * stepMs(n);
const ascii = (max) => (v) => v.replace(/[^\x20-\x7e]/g, "").slice(0, max);
const isDecMode = (mode) => mode === "decrypt";
const utf8 = (text) => new TextEncoder().encode(text);

// SHA-256 keeps the message inside one 512-bit block: 55 bytes + 1 + 8 length bytes = 64
const SHA_MAX_BYTES = 55;

// DES block/key text: 16 hex digits, or up to 8 bytes of ascii (\xHH for other bytes)
const desClean = (raw, format, prev) =>
  format === "hex" ? raw.toUpperCase().replace(/[^0-9A-F]/g, "").slice(0, 16) : asciiToBytes(raw).length <= 8 ? raw : prev;

export const CIPHERS = [
  {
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
  },
  {
    id: "des",
    group: "modern",
    title: "DES-64",
    sample: DES_PRESETS[0].block,
    maxChars: (mode, k) => (k.format === "hex" ? 16 : 8),
    cleanMessage: (raw, { keys, prev }) => desClean(raw, keys.format, prev),
    countLabel: (msg, k) => (k.format === "hex" ? `${msg.length}/16` : `${asciiToBytes(msg).length}/8 bytes`),
    placeholder: (mode, k) => (k.format === "hex" ? "16 HEX DIGITS" : "8 BYTES, \\xHH FOR OTHERS"),
    resultLabel: (mode) => (isDecMode(mode) ? "plain hex" : "cipher hex"),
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
  },
  {
    id: "aes",
    group: "modern",
    title: "AES-128",
    sample: "Two One Nine Two",
    maxChars: (mode) => (isDecMode(mode) ? 32 : 16),
    cleanMessage: (v, { max, mode }) => (isDecMode(mode) ? v.toUpperCase().replace(/[^0-9A-F]/g, "") : ascii(16)(v)).slice(0, max),
    placeholder: (mode) => (isDecMode(mode) ? "32 HEX DIGITS" : "UP TO 16 CHARACTERS"),
    resultLabel: (mode) => (isDecMode(mode) ? "plain" : "cipher hex"),
    keys: [{ name: "key", label: "key (16 chars)", initial: "Thats my Kung Fu", clean: ascii(16), width: 180 }],
    trace: (msg, k, mode) => aesTrace(msg, k.key, mode),
    // decrypted bytes go back to encrypt as text, so only when they are printable
    swapInput: (t) => (dec(t) ? printable(t.outputBytes) || null : t.outputHex),
    scenes: (t) => [
      { id: "state", label: dec(t) ? "hex → state" : "text → state", dur: 4200, View: SceneAesState },
      { id: "keys", label: "key expansion", dur: AES_KEYS_MS, View: SceneAesKeys },
      { id: "first", label: `add round key K${dec(t) ? 10 : 0}`, dur: 4200, View: SceneAesFirstKey },
      { id: "round1", label: "round 1 x-ray", dur: 4 * 4500, View: SceneAesRound1 },
      { id: "rounds", label: "10 rounds", dur: 10 * 1300, View: SceneAesRounds },
      { id: "out", label: dec(t) ? "plaintext" : "ciphertext", dur: 4200, View: SceneAesOut },
    ],
    stages: ["state", "key schedule", "sub · shift", "mix · key", "10 rounds"],
    preview: "round1",
  },
  {
    id: "hill",
    title: "HILL-26",
    sample: HILL_PRESETS[0].sample,
    maxChars: 12,
    keys: [{ name: "matrix", initial: HILL_PRESETS[0].matrix, Editor: MatrixKeyEditor }],
    presets: HILL_PRESETS.map((p) => ({ id: p.id, label: p.label, message: p.sample, keys: { matrix: p.matrix } })),
    trace: (msg, k, mode) => hillTrace(msg, k.matrix, mode),
    // the output can only be decrypted when K has an inverse mod 26
    swapInput: (t) => (t.canRun && (dec(t) || t.invertible) ? t.output : null),
    resultMeta: (t) => (t.padCount > 0 ? `(padded with ${t.padCount}× X)` : null),
    scenes: (t) => [
      { id: "nums", label: "text → nums", dur: 3600, View: SceneHillNums },
      { id: "matrix", label: dec(t) ? "key inverse K⁻¹" : "key matrix K", dur: 4400, View: SceneHillMatrix },
      { id: "multiply", label: dec(t) ? "K⁻¹ × C" : "K × P", dur: hillBlockStart(Math.max(1, t.blocks.length)) + 500, View: SceneHillMultiply },
      { id: "mod", label: "mod 26", dur: 4500, View: SceneHillMod },
      { id: "result", label: dec(t) ? "plaintext" : "ciphertext", dur: 4200, View: SceneHillResult },
    ],
    stages: ["numbers", "key K", "K × P", "mod 26", "cipher"],
    Preview: HillPreview,
  },
  {
    id: "playfair",
    title: "PLAYFAIR",
    sample: "MEETATTHESCHOOLHOUSE",
    maxChars: 24,
    keys: [{ name: "key", label: "keyword", initial: "MONARCHY", clean: letters(12), width: 150 }],
    trace: (msg, k, mode) => {
      const t = playfairTrace(msg, k.key, mode);
      return { ...t, resultIn: t.prepared }; // result scene shows the pairs incl. filler X's
    },
    scenes: (t) => [
      { id: "grid", label: "5×5 key grid", dur: 5200, View: ScenePfGrid },
      { id: "pairs", label: "split into pairs", dur: 4200, View: ScenePfPairs },
      { id: "rules", label: "apply the rules", dur: perLetter(t.pairs.length) * 1.6, View: ScenePfRules },
      result(t),
    ],
    stages: ["keyword", "5×5 grid", "pairs", "rules", "cipher"],
    preview: "rules",
  },
  {
    id: "vigenere",
    title: "VIGENÈRE",
    sample: "WEAREDISCOVEREDSAVEYOURSELF",
    maxChars: 28,
    keys: [{ name: "key", label: "keyword", initial: "DECEPTIVE", clean: letters(12), width: 150 }],
    trace: (msg, k, mode) => vigenereTrace(msg, k.key, mode),
    scenes: (t) => [
      { id: "key", label: "repeat the key", dur: 4200, View: SceneVigKey },
      { id: "table", label: "tableau lookup", dur: perLetter(t.steps.length) * 1.3, View: SceneVigTable },
      result(t),
    ],
    stages: ["key", "repeat", "tableau", "mod 26", "cipher"],
    preview: "table",
  },
  {
    id: "mono",
    title: "MONO-ALPHABETIC",
    sample: "IFWEWISHTOREPLACELETTERS",
    maxChars: 24,
    keys: [
      { name: "key", label: "key (26 letters)", initial: "DKVQFIBJWPESCXHTMYAUOLRGZN", clean: letters(26), width: 300 },
    ],
    trace: (msg, k, mode) => monoTrace(msg, k.key, mode),
    scenes: (t) => [
      { id: "alphabet", label: "the key alphabet", dur: 4500, View: SceneMonoAlphabet },
      { id: "swap", label: "swap letters", dur: perLetter(t.steps.length), View: SceneMonoSwap },
      result(t),
    ],
    stages: ["26-letter key", "A→D, B→K…", "swap", "cipher"],
    preview: "swap",
  },
  {
    id: "vernam",
    title: "VERNAM",
    sample: "HELLO",
    maxChars: 12,
    modes: false,
    resultLabel: () => "cipher bits",
    keys: [{ name: "key", label: "key", initial: "XMCKL", clean: letters(16), width: 150 }],
    trace: (msg, k) => vernamTrace(msg, k.key),
    scenes: (t) => [
      { id: "bits", label: "letters → bits", dur: 4600, View: SceneVernamBits },
      { id: "xor", label: "XOR with key", dur: perLetter(t.steps.length) * 1.8, View: SceneVernamXor },
      { id: "undo", label: "XOR again = decrypt", dur: 5200, View: SceneVernamUndo },
    ],
    stages: ["bits", "key bits", "XOR", "undo"],
    preview: "xor",
  },
  {
    id: "railfence",
    title: "RAIL FENCE",
    sample: "WEAREDISCOVERED",
    maxChars: 24,
    keys: [{ name: "rails", label: "rails", initial: "3", clean: digits(1), width: 60 }],
    trace: (msg, k, mode) => {
      const rails = Number(k.rails);
      if (!(rails >= 2)) return { mode, error: "use at least 2 rails", input: "", output: "" };
      return railFenceTrace(msg, rails, mode);
    },
    scenes: (t) => [
      { id: "fill", label: dec(t) ? "fill rail by rail" : "write in a zigzag", dur: perLetter(t.input.length) * 0.6 + 800, View: SceneGridFill },
      { id: "read", label: dec(t) ? "read the zigzag" : "read rail by rail", dur: perLetter(t.input.length) * 0.6 + 800, View: SceneGridRead },
      result(t),
    ],
    stages: ["rails", "zigzag", "read rails", "cipher"],
    preview: "fill",
  },
  {
    id: "rowtrans",
    title: "ROW TRANSPOSITION",
    sample: "ATTACKPOSTPONEDUNTILTWOAM",
    maxChars: 28,
    // key = the order the columns are read in, e.g. 3421567 reads column 3 first
    keys: [{ name: "key", label: "key (column order)", initial: "3421567", clean: digits(9), width: 130 }],
    trace: (msg, k, mode) => rowTransTrace(msg, k.key, mode),
    resultMeta: (t) => (t.padText ? `(padded with ${t.padText})` : null),
    scenes: (t) => [
      { id: "fill", label: dec(t) ? "fill columns in key order" : "write row by row", dur: perLetter(t.input.length) * 0.5 + 800, View: SceneGridFill },
      { id: "read", label: dec(t) ? "read row by row" : "read columns in key order", dur: perLetter(t.input.length) * 0.5 + 800, View: SceneGridRead },
      result(t),
    ],
    stages: ["key order", "write rows", "read cols", "cipher"],
    preview: "read",
  },
  {
    id: "affine",
    title: "AFFINE",
    sample: "AFFINECIPHER",
    maxChars: 16,
    keys: [
      { name: "a", label: "a", initial: "5", clean: digits(2), width: 56 },
      { name: "b", label: "b", initial: "8", clean: digits(2), width: 56 },
    ],
    trace: (msg, k, mode) => affineTrace(msg, Number(k.a || 0), Number(k.b || 0), mode),
    scenes: (t) => [
      { id: "key", label: "key a, b", dur: 6000, View: SceneAffineKey },
      { id: "letters", label: "letter by letter", dur: perLetter(t.steps.length) * 1.4, View: SceneAffineSteps },
      result(t),
    ],
    stages: ["a, b", "a·x + b", "mod 26", "cipher"],
    preview: "letters",
  },
];

export const CIPHER_BY_ID = Object.fromEntries(CIPHERS.map((c) => [c.id, c]));

// Fresh key values for a cipher: { keyName: initialValue }
export const initialKeys = (cipher) => Object.fromEntries(cipher.keys.map((k) => [k.name, k.initial]));
