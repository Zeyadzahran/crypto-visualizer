import { C, lerp, appear, rowLayout, stepAt } from "../util";
import { Arrow, Hint, Note, Tile } from "../parts";

const CELL = 72;
const GX = 60;
const GY = 128;
const cx = (c) => GX + c * CELL;
const cy = (r) => GY + r * CELL;

// The 5×5 key grid. `marks` colours specific cells: { "r,c": fill }.
function Grid({ grid, keyCount, shown = 25, marks = {} }) {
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

// Playfair scene 1: fill the 5×5 grid with the keyword, then the rest of the alphabet.
export function ScenePfGrid({ trace, p, keys }) {
  const shown = Math.floor(appear(p, 0.1, 0.85) * 25 + 0.001);
  return (
    <g>
      <Grid grid={trace.grid} keyCount={trace.keyCount} shown={shown} />
      <g transform="translate(500 190)" className="mono" fontSize={18} fill={C.ink}>
        <text opacity={appear(p, 0, 0.1)}>
          keyword: <tspan className="display" fill={C.red}>{keys.key || "—"}</tspan>
        </text>
        <text y={44} opacity={appear(p, 0.1, 0.2) * 0.75}>1. keyword letters first (no repeats)</text>
        <text y={78} opacity={appear(p, 0.4, 0.5) * 0.75}>2. then the rest of the alphabet</text>
        <text y={112} opacity={appear(p, 0.6, 0.7) * 0.75}>3. I and J share one cell</text>
        <text y={178} opacity={appear(p, 0.88, 0.98)} className="display" fontSize={22}>
          25 cells, every letter once.
        </text>
      </g>
    </g>
  );
}

// Playfair scene 2: split the message into letter pairs.
export function ScenePfPairs({ trace, p }) {
  const { pairs } = trace;
  if (pairs.length === 0) return <Note>type letters A–Z to start</Note>;
  const dec = trace.mode === "decrypt";
  const letters = [...trace.input];
  const top = rowLayout(letters.length, { maxW: 56, gap: 6 });
  const pairGap = 22;
  const pw = Math.min(56, (900 - (pairs.length - 1) * pairGap) / (pairs.length * 2));
  const total = pairs.length * 2 * pw + (pairs.length - 1) * pairGap;
  const px = (k) => 500 - total / 2 + k * (2 * pw + pairGap);
  const fillers = pairs.filter((pr) => pr.padded).length;

  return (
    <g>
      <Hint>
        {dec
          ? "ciphertext is read two letters at a time"
          : "pairs of two · double letter → put X between (Q if it is X) · odd length → add X"}
      </Hint>
      {letters.map((ch, i) => (
        <Tile key={i} x={top.x(i)} y={170} w={top.w} h={top.w * 1.1} ch={ch} fill={C.grey} opacity={appear(p, 0, 0.12)} />
      ))}
      {pairs.map((pr, k) => {
        const show = appear(p, 0.2 + (k / pairs.length) * 0.6, 0.3 + (k / pairs.length) * 0.6);
        const x = px(k);
        return (
          <g key={k} opacity={show} transform={`translate(0 ${(1 - show) * -30})`}>
            <Tile x={x} y={320} w={pw} h={pw * 1.2} ch={pr.a} fill={C.blueLight} />
            <Tile
              x={x + pw}
              y={320}
              w={pw}
              h={pw * 1.2}
              ch={pr.b}
              fill={pr.padded ? C.red : C.blueLight}
              color={pr.padded ? "#fff" : C.ink}
            />
            <path
              d={`M ${x} ${330 + pw * 1.2} L ${x} ${340 + pw * 1.2} L ${x + 2 * pw} ${340 + pw * 1.2} L ${x + 2 * pw} ${330 + pw * 1.2}`}
              fill="none"
              stroke={C.ink}
              strokeWidth={2}
            />
          </g>
        );
      })}
      {fillers > 0 && (
        <text x={500} y={480} textAnchor="middle" className="mono" fontSize={16} fill={C.red} opacity={appear(p, 0.85, 0.95)}>
          {fillers} filler letter{fillers > 1 ? "s" : ""} added (red)
        </text>
      )}
    </g>
  );
}

const RULES = {
  row: ["same row", "take the letter to the right", "take the letter to the left"],
  col: ["same column", "take the letter below", "take the letter above"],
  rect: ["rectangle", "swap columns: stay in your row, use the other's column", "swap columns: stay in your row, use the other's column"],
};

// Playfair scene 3: apply the rule to each pair.
export function ScenePfRules({ trace, p }) {
  const { pairs } = trace;
  if (pairs.length === 0) return <Note>type letters A–Z to start</Note>;
  const dec = trace.mode === "decrypt";
  const { i, t } = stepAt(p, pairs.length);
  const pr = pairs[i];
  const inA = appear(t, 0, 0.15);
  const ruleA = appear(t, 0.2, 0.4);
  const outA = appear(t, 0.45, 0.65);

  const marks = {};
  if (inA > 0.5) {
    marks[pr.inA.join(",")] = C.yellow;
    marks[pr.inB.join(",")] = C.yellow;
  }
  if (outA > 0.5) {
    marks[pr.outA.join(",")] = C.red;
    marks[pr.outB.join(",")] = C.red;
  }
  const mid = (rc) => [cx(rc[1]) + CELL / 2, cy(rc[0]) + CELL / 2];
  const [r1, c1] = pr.inA;
  const [r2, c2] = pr.inB;

  // compact list of all pairs on the right, with outputs filling in
  const list = rowLayout(pairs.length, { x0: 470, width: 490, maxW: 56, gap: 8 });

  return (
    <g>
      <Grid grid={trace.grid} keyCount={0} marks={marks} />
      {pr.rule === "rect" && (
        <rect
          x={cx(Math.min(c1, c2)) + 1}
          y={cy(Math.min(r1, r2)) + 1}
          width={(Math.abs(c1 - c2) + 1) * CELL - 2}
          height={(Math.abs(r1 - r2) + 1) * CELL - 2}
          fill="none"
          stroke={C.blue}
          strokeWidth={4}
          strokeDasharray="10 6"
          opacity={ruleA}
        />
      )}
      {pr.rule !== "rect" &&
        [
          [pr.inA, pr.outA],
          [pr.inB, pr.outB],
        ].map(([from, to], k) => {
          const [x1, y1] = mid(from);
          const [x2, y2] = mid(to);
          const wraps = Math.abs(x2 - x1) > CELL * 1.5 || Math.abs(y2 - y1) > CELL * 1.5;
          return wraps ? null : (
            <Arrow key={k} x1={lerp(x1, x2, 0.25)} y1={lerp(y1, y2, 0.25)} x2={lerp(x1, x2, 0.75)} y2={lerp(y1, y2, 0.75)} color={C.blue} width={3} opacity={ruleA} />
          );
        })}

      {pairs.map((q, k) => (
        <g key={k}>
          <text
            x={list.x(k) + list.w / 2}
            y={150}
            textAnchor="middle"
            className="mono"
            fontSize={Math.min(18, list.w * 0.38)}
            fill={C.ink}
            fontWeight={k === i ? "bold" : "normal"}
            opacity={k === i ? 1 : 0.45}
          >
            {q.a + q.b}
          </text>
          <text
            x={list.x(k) + list.w / 2}
            y={176}
            textAnchor="middle"
            className="mono"
            fontSize={Math.min(18, list.w * 0.38)}
            fill={C.red}
            opacity={k < i || (k === i && t > 0.7) ? 1 : 0}
          >
            {q.out}
          </text>
        </g>
      ))}

      <g transform="translate(715 250)">
        <g opacity={inA}>
          <Tile x={-130} y={0} w={60} h={70} ch={pr.a} fill={C.yellow} />
          <Tile x={-66} y={0} w={60} h={70} ch={pr.b} fill={C.yellow} />
        </g>
        <Arrow x1={10} y1={35} x2={60} y2={35} color={C.red} width={3} opacity={outA} />
        <g opacity={outA}>
          <Tile x={72} y={0} w={60} h={70} ch={pr.out[0]} fill={C.red} color="#fff" />
          <Tile x={136} y={0} w={60} h={70} ch={pr.out[1]} fill={C.red} color="#fff" />
        </g>
        <text x={0} y={130} textAnchor="middle" className="display" fontSize={26} fill={C.blue} opacity={ruleA}>
          {RULES[pr.rule][0]}
        </text>
        <text x={0} y={162} textAnchor="middle" className="mono" fontSize={14.5} fill={C.ink} opacity={ruleA * 0.8}>
          {RULES[pr.rule][dec ? 2 : 1]}
        </text>
        {pr.rule !== "rect" && (
          <text x={0} y={186} textAnchor="middle" className="mono" fontSize={13} fill={C.ink} opacity={ruleA * 0.55}>
            (wraps around at the edge)
          </text>
        )}
      </g>
    </g>
  );
}
