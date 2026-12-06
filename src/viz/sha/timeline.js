import { buildTimeline } from "../sceneTimeline";
import SceneBits from "./SceneBits";
import ScenePad from "./ScenePad";
import SceneWords from "./SceneWords";
import SceneRounds from "./SceneRounds";
import SceneHash from "./SceneHash";
import { roundStart, wordStart } from "./pacing";

// SHA-256 scenes, in order, with how long each one plays (ms).
export const SHA_TIMELINE = buildTimeline([
  { id: "bits", label: "text → bits", dur: 3500, View: SceneBits },
  { id: "pad", label: "pad to 512", dur: 4500, View: ScenePad },
  { id: "words", label: "16 → 64 words", dur: wordStart(48) + 600, View: SceneWords },
  { id: "rounds", label: "64 rounds", dur: roundStart(64) + 600, View: SceneRounds },
  { id: "hash", label: "add → hash", dur: 4500, View: SceneHash },
]);

// Times where each of the 64 rounds has just finished (new a…h are in place).
// The player's "round" buttons pause on these so two rounds can be compared.
const roundsScene = SHA_TIMELINE.scenes.find((s) => s.id === "rounds");
export const ROUND_STOPS = Array.from({ length: 64 }, (_, r) => roundsScene.start + roundStart(r + 1) - 1);
