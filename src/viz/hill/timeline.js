import { buildTimeline } from "../sceneTimeline";
import SceneHillNums from "./SceneHillNums";
import SceneHillMatrix from "./SceneHillMatrix";
import SceneHillMultiply from "./SceneHillMultiply";
import SceneHillMod from "./SceneHillMod";
import SceneHillResult from "./SceneHillResult";
import { hillBlockStart } from "./pacing";

// Hill scenes. The multiply scene grows with the number of vector blocks.
export function buildHillTimeline(blockCount, mode = "encrypt") {
  const dec = mode === "decrypt";
  return buildTimeline([
    { id: "nums", label: "text → nums", dur: 3600, View: SceneHillNums },
    { id: "matrix", label: dec ? "key inverse K⁻¹" : "key matrix K", dur: 4400, View: SceneHillMatrix },
    { id: "multiply", label: dec ? "K⁻¹ × C" : "K × P", dur: hillBlockStart(Math.max(1, blockCount)) + 500, View: SceneHillMultiply },
    { id: "mod", label: "mod 26", dur: 4500, View: SceneHillMod },
    { id: "result", label: dec ? "plaintext" : "ciphertext", dur: 4200, View: SceneHillResult },
  ]);
}
