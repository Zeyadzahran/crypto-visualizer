import { HILL_PRESETS, hillTrace } from "./hill";
import HillPreview from "./HillPreview";
import MatrixKeyEditor from "./MatrixKeyEditor";
import SceneHillMatrix from "./SceneHillMatrix";
import SceneHillMod from "./SceneHillMod";
import SceneHillMultiply from "./SceneHillMultiply";
import SceneHillNums from "./SceneHillNums";
import SceneHillResult from "./SceneHillResult";
import { hillBlockStart } from "./pacing";
import { isDec } from "../shared";

export const hill = {
  id: "hill",
  title: "HILL-26",
  sample: HILL_PRESETS[0].sample,
  maxChars: 12,
  keys: [{ name: "matrix", initial: HILL_PRESETS[0].matrix, Editor: MatrixKeyEditor }],
  presets: HILL_PRESETS.map((p) => ({ id: p.id, label: p.label, message: p.sample, keys: { matrix: p.matrix } })),
  trace: (msg, k, mode) => hillTrace(msg, k.matrix, mode),
  // the output can only be decrypted when K has an inverse mod 26
  swapInput: (t) => (t.canRun && (isDec(t.mode) || t.invertible) ? t.output : null),
  resultMeta: (t) => (t.padCount > 0 ? `(padded with ${t.padCount}× X)` : null),
  scenes: (t) => [
    { id: "nums", label: "text → nums", dur: 3600, View: SceneHillNums },
    { id: "matrix", label: isDec(t.mode) ? "key inverse K⁻¹" : "key matrix K", dur: 4400, View: SceneHillMatrix },
    { id: "multiply", label: isDec(t.mode) ? "K⁻¹ × C" : "K × P", dur: hillBlockStart(Math.max(1, t.blocks.length)) + 500, View: SceneHillMultiply },
    { id: "mod", label: "mod 26", dur: 4500, View: SceneHillMod },
    { id: "result", label: isDec(t.mode) ? "plaintext" : "ciphertext", dur: 4200, View: SceneHillResult },
  ],
  stages: ["numbers", "key K", "K × P", "mod 26", "cipher"],
  Preview: HillPreview,
};
