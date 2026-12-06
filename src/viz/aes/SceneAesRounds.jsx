import { C, stepAt } from "../util";
import { Hint } from "../parts";
import { OpView } from "./OpView";
import { StateGrid } from "./StateGrid";

// ---------- 3. first AddRoundKey ----------

export function SceneAesFirstKey({ trace, p }) {
  return <OpView op={trace.initial} t={p} />;
}

// ---------- 4. round 1, operation by operation ----------

export function SceneAesRound1({ trace, p }) {
  const ops = trace.rounds[0].ops;
  const { i, t } = stepAt(p, ops.length);
  return (
    <g>
      <Hint>
        round 1 · step {i + 1} of {ops.length}: {ops.map((o) => o.name).join(" → ")}
      </Hint>
      <OpView op={ops[i]} t={t} />
    </g>
  );
}

// ---------- 5. all ten rounds ----------

export function SceneAesRounds({ trace, p }) {
  const { i, t } = stepAt(p, 10);
  const round = trace.rounds[i];
  const prev = i === 0 ? trace.initial.after : trace.rounds[i - 1].state;
  const cell = 64;
  const gx = 500 - 2 * cell;
  const lit = Math.floor(t * (round.ops.length + 1));
  return (
    <g>
      <Hint>every round repeats the same steps with the next round key{trace.mode === "decrypt" ? "" : " · the last round skips MixColumns"}</Hint>
      {Array.from({ length: 10 }, (_, r) => (
        <g key={r}>
          <rect x={150 + r * 72} y={130} width={64} height={30} fill={r < i ? C.blueLight : r === i ? C.yellow : C.card} stroke={C.ink} strokeWidth={2} />
          <text x={150 + r * 72 + 32} y={151} textAnchor="middle" className="mono" fontSize={14} fill={C.ink}>
            R{r + 1}
          </text>
        </g>
      ))}
      <StateGrid
        x={gx}
        y={210}
        bytes={t > 0.7 ? round.state : prev}
        cell={cell}
        fill={(k) => (t > 0.7 && round.state[k] !== prev[k] ? C.yellowLight : C.card)}
      />
      {round.ops.map((o, k) => (
        <g key={k}>
          <rect x={60} y={220 + k * 52} width={190} height={38} fill={k < lit ? C.yellow : C.card} stroke={C.ink} strokeWidth={2} />
          <text x={155} y={244 + k * 52} textAnchor="middle" className="mono" fontSize={14} fill={C.ink}>
            {o.name}
          </text>
        </g>
      ))}
      <StateGrid x={790} y={250} bytes={round.ops.find((o) => o.key).key} cell={34} label={`key K${round.ops.find((o) => o.key).keyIndex}`} />
    </g>
  );
}
