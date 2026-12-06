import { playfairTrace } from "./playfair";
import ScenePfGrid from "./ScenePfGrid";
import ScenePfPairs from "./ScenePfPairs";
import ScenePfRules from "./ScenePfRules";
import { letters, perLetter, result } from "../shared";

export const playfair = {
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
};
