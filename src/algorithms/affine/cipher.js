import { affineTrace } from "./affine";
import SceneAffineKey from "./SceneAffineKey";
import SceneAffineSteps from "./SceneAffineSteps";
import { digits, perLetter, result } from "../shared";

export const affine = {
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
};
