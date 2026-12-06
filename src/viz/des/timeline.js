import { buildTimeline } from "../sceneTimeline";
import SceneDesIP from "./SceneDesIP";
import SceneDesKeys from "./SceneDesKeys";
import SceneDesF from "./SceneDesF";
import SceneDesRounds from "./SceneDesRounds";
import SceneDesFinal from "./SceneDesFinal";
import { desKeyStart, desRoundStart } from "./pacing";

// DES scenes, in order, with how long each one plays (ms).
export const DES_TIMELINE = buildTimeline([
  { id: "ip", label: "64-bit + IP", dur: 4600, View: SceneDesIP },
  { id: "keys", label: "16 subkeys", dur: desKeyStart(16) + 500, View: SceneDesKeys },
  { id: "fbox", label: "F-function", dur: 6200, View: SceneDesF },
  { id: "rounds", label: "16 rounds", dur: desRoundStart(16) + 600, View: SceneDesRounds },
  { id: "fp", label: "FP → hex", dur: 4600, View: SceneDesFinal },
]);
