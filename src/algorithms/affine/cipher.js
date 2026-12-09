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
  stages: ["a, b", "a·p + b", "mod 26", "cipher"],
  preview: "letters",
};

// Caesar: the affine cipher with a = 1 and b = k, shown with the lecture's formula c = (p + k) mod 26
export const caesar = {
  id: "caesar",
  title: "CAESAR",
  sample: "MEETMEAFTERTHETOGAPARTY",
  maxChars: 24,
  keys: [{ name: "k", label: "shift k", initial: "3", clean: digits(2), width: 56 }],
  trace: (msg, k, mode) => ({ ...affineTrace(msg, 1, Number(k.k || 0) % 26, mode), caesar: true }),
  scenes: (t) => [
    { id: "key", label: "shift k", dur: 5000, View: SceneAffineKey },
    { id: "letters", label: "letter by letter", dur: perLetter(t.steps.length) * 1.2, View: SceneAffineSteps },
    result(t),
  ],
  stages: ["k", "p + k", "mod 26", "cipher"],
  preview: "letters",
};
