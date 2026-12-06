import { vigenereTrace } from "./vigenere";
import SceneVigKey from "./SceneVigKey";
import SceneVigTable from "./SceneVigTable";
import { letters, perLetter, result } from "../shared";

export const vigenere = {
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
};
