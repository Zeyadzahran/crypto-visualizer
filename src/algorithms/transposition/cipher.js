import { railFenceTrace, rowTransTrace } from "./transposition";
import SceneGridFill from "./SceneGridFill";
import SceneGridRead from "./SceneGridRead";
import { digits, isDec, perLetter, result } from "../shared";

export const railFence = {
  id: "railfence",
  title: "RAIL FENCE",
  sample: "WEAREDISCOVERED",
  maxChars: 24,
  keys: [{ name: "rails", label: "rails", initial: "3", clean: digits(1), width: 60 }],
  trace: (msg, k, mode) => {
    const rails = Number(k.rails);
    if (!(rails >= 2)) return { mode, error: "use at least 2 rails", input: "", output: "" };
    return railFenceTrace(msg, rails, mode);
  },
  scenes: (t) => [
    { id: "fill", label: isDec(t.mode) ? "fill rail by rail" : "write in a zigzag", dur: perLetter(t.input.length) * 0.6 + 800, View: SceneGridFill },
    { id: "read", label: isDec(t.mode) ? "read the zigzag" : "read rail by rail", dur: perLetter(t.input.length) * 0.6 + 800, View: SceneGridRead },
    result(t),
  ],
  stages: ["rails", "zigzag", "read rails", "cipher"],
  preview: "fill",
};

export const rowTrans = {
  id: "rowtrans",
  title: "ROW TRANSPOSITION",
  sample: "ATTACKPOSTPONEDUNTILTWOAM",
  maxChars: 28,
  // key = the order the columns are read in, e.g. 3421567 reads column 3 first
  keys: [{ name: "key", label: "key (column order)", initial: "3421567", clean: digits(9), width: 130 }],
  trace: (msg, k, mode) => rowTransTrace(msg, k.key, mode),
  resultMeta: (t) => (t.padText ? `(padded with ${t.padText})` : null),
  scenes: (t) => [
    { id: "fill", label: isDec(t.mode) ? "fill columns in key order" : "write row by row", dur: perLetter(t.input.length) * 0.5 + 800, View: SceneGridFill },
    { id: "read", label: isDec(t.mode) ? "read row by row" : "read columns in key order", dur: perLetter(t.input.length) * 0.5 + 800, View: SceneGridRead },
    result(t),
  ],
  stages: ["key order", "write rows", "read cols", "cipher"],
  preview: "read",
};
