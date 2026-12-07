import { Tile } from "../../components/parts";
import { C } from "../../scenes/util";
import { CELL, cx, cy } from "./layout";

// The 5×5 key grid. `marks` colours specific cells: { "r,c": fill }.
export default function PlayfairGrid({ grid, keyCount, shown = 25, marks = {} }) {
  return (
    <g>
      {[...grid].map((ch, i) => {
        const r = Math.floor(i / 5);
        const c = i % 5;
        const mark = marks[`${r},${c}`];
        const isKey = i < keyCount;
        return (
          <Tile
            key={ch}
            x={cx(c) + 3}
            y={cy(r) + 3}
            w={CELL - 6}
            h={CELL - 6}
            ch={ch === "I" ? "I/J" : ch}
            size={ch === "I" ? 22 : 30}
            shadow={mark ? 4 : 0}
            fill={mark ?? (isKey ? "#ffd6cc" : C.card)}
            color={mark === C.red ? "#fff" : C.ink}
            opacity={i < shown ? 1 : 0}
          />
        );
      })}
    </g>
  );
}
