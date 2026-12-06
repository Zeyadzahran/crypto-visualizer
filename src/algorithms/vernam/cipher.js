import { vernamTrace } from "./vernam";
import SceneVernamBits from "./SceneVernamBits";
import SceneVernamUndo from "./SceneVernamUndo";
import SceneVernamXor from "./SceneVernamXor";
import { letters, perLetter } from "../shared";

export const vernam = {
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
};
