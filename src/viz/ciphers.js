// One entry per cipher that uses the shared CipherPage. The page,
// the router and the home page cards all read from this list, so adding a
// cipher only needs a `*Trace` function (src/crypto/classical/), its scenes, and an entry below.
//
// Entry fields:
//   group     – "modern" or "classical" (default) — where it shows on the home page
//   maxChars  – message length limit, a number or (mode) → number
//   cleanMessage – (raw, max, mode) → allowed message (default: letters A–Z only)
//   placeholder  – (mode) → input placeholder text
//   resultLabel  – (mode) → label for the output line under the player
//   keys      – key inputs: { name, label, initial, clean(raw) → value, width }
//   trace     – (message, keys, mode) → trace object
//   scenes    – (trace) → [{ id, label, dur (ms), View }]
//   modes     – false when encrypt/decrypt is the same operation (Vernam)
//   swapInput – (optional) trace → output as input for the other mode, or null if it can't be typed there
//   stages    – short labels for the home page card
//   resultIn  – (optional, on the trace) input text to show in the result scene
//   preview   – id of the scene that loops on the home page card

import { affineTrace } from "../crypto/classical/affine";
import { monoTrace } from "../crypto/classical/mono";
import { playfairTrace } from "../crypto/classical/playfair";
import { railFenceTrace, rowTransTrace } from "../crypto/classical/transposition";
import { vernamTrace } from "../crypto/classical/vernam";
import { vigenereTrace } from "../crypto/classical/vigenere";
import { aesTrace, printable } from "../crypto/aes";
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

export const CIPHERS = [
  {
    id: "aes",
    group: "modern",
    title: "AES-128",
    sample: "Two One Nine Two",
    maxChars: (mode) => (isDecMode(mode) ? 32 : 16),
    cleanMessage: (v, max, mode) => (isDecMode(mode) ? v.toUpperCase().replace(/[^0-9A-F]/g, "") : ascii(16)(v)).slice(0, max),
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
