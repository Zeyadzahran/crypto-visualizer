import { Arrow, Note, Tile } from "../../components/parts";
import { C, appear, lerp, rowLayout, stepAt } from "../../scenes/util";
import PlayfairGrid from "./PlayfairGrid";
import { CELL, cx, cy } from "./layout";

const RULES = {
  row: ["same row", "take the letter to the right", "take the letter to the left"],
  col: ["same column", "take the letter below", "take the letter above"],
  rect: ["rectangle", "swap columns: stay in your row, use the other's column", "swap columns: stay in your row, use the other's column"],
};

// Playfair scene 3: apply the rule to each pair.
export default function ScenePfRules({ trace, p }) {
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
      <PlayfairGrid grid={trace.grid} keyCount={0} marks={marks} />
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
