import { monoTrace } from "./mono";
import SceneMonoAlphabet from "./SceneMonoAlphabet";
import SceneMonoSwap from "./SceneMonoSwap";
import { letters, perLetter, result } from "../shared";

export const mono = {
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
};
