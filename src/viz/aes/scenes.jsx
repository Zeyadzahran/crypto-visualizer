import { INV_MIX, INV_SBOX, MIX, SBOX, hex2 } from "../../crypto/aes";
import { C, appear, clamp, lerp, rowLayout, stepAt } from "../util";
import { Arrow, Hint, Tile } from "../parts";

// AES scenes. The state is 16 bytes in column order: byte k → row k % 4, column ⌊k / 4⌋.

const COL_FILLS = [C.blueLight, "#ffd6cc", C.yellowLight, "#d9f2d9"];

// 4×4 grid of hex bytes. `fill(k)` and `mark(k)` let scenes colour or outline cells.
function StateGrid({ x, y, bytes, cell = 56, fill, mark, label, opacity = 1 }) {
  return (
    <g opacity={opacity}>
      {label && (
        <text x={x + 2 * cell} y={y - 12} textAnchor="middle" className="mono" fontSize={14} fill={C.ink} opacity={0.7}>
          {label}
        </text>
      )}
      {bytes.map((b, k) => {
        const cx = x + Math.floor(k / 4) * cell;
        const cy = y + (k % 4) * cell;
        const marked = mark?.(k);
        return (
          <g key={k}>
            <rect
              x={cx}
              y={cy}
              width={cell}
              height={cell}
              fill={fill?.(k) ?? C.card}
              stroke={C.ink}
              strokeWidth={marked ? 3.5 : 1.5}
            />
            {marked && <rect x={cx + 3} y={cy + 3} width={cell - 6} height={cell - 6} fill="none" stroke={C.red} strokeWidth={2.5} />}
            <text x={cx + cell / 2} y={cy + cell / 2 + cell * 0.13} textAnchor="middle" className="mono" fontSize={cell * 0.36} fill={C.ink}>
              {hex2(b)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

// ---------- 1. input bytes → state ----------

export function SceneAesState({ trace, p }) {
  const dec = trace.mode === "decrypt";
  const row = rowLayout(16, { maxW: 50, gap: 5 });
  const cell = 62;
  const gx = 500 - 2 * cell;
  const gy = 250;
  return (
    <g>
      <Hint>
        {dec ? "32 hex digits → 16 bytes" : "each character → 1 byte (short text is padded with 00)"} · bytes fill the 4×4 state column by column
      </Hint>
      {trace.input.map((b, k) => {
        const m = appear(p, 0.25 + k * 0.035, 0.35 + k * 0.035);
        const x = lerp(row.x(k), gx + Math.floor(k / 4) * cell + 4, m);
        const y = lerp(150, gy + (k % 4) * cell + 4, m);
        const w = lerp(row.w, cell - 8, m);
        const ch = !dec ? trace.inputText[k] : null;
        return (
          <g key={k} opacity={appear(p, k * 0.012, 0.1 + k * 0.012)}>
            {ch && (
              <text x={row.x(k) + row.w / 2} y={138} textAnchor="middle" className="mono" fontSize={14} fill={C.ink} opacity={0.6 * (1 - m)}>
                {ch === " " ? "␣" : ch}
              </text>
            )}
            <Tile x={x} y={y} w={w} h={w} ch={hex2(b)} fill={COL_FILLS[Math.floor(k / 4)]} shadow={m > 0 && m < 1 ? 3 : 0} />
          </g>
        );
      })}
      {[0, 1, 2, 3].map((c) => (
        <text key={c} x={gx + c * cell + cell / 2} y={gy + 4 * cell + 26} textAnchor="middle" className="mono" fontSize={13} fill={C.ink} opacity={appear(p, 0.85, 0.95) * 0.6}>
          col {c}
        </text>
      ))}
    </g>
  );
}

// ---------- 2. key expansion: 16 key bytes → 44 words → 11 round keys ----------

// First 4 computed words play slowly so the g-function can be followed, the rest quickly.
const SLOW_WORDS = 4;
const SLOW_MS = 1800;
const FAST_MS = 200;
export const AES_KEYS_MS = 1200 + SLOW_WORDS * SLOW_MS + (40 - SLOW_WORDS) * FAST_MS + 1200;

function wordAt(ms) {
  const t = ms - 1200;
  if (t < 0) return { j: -1, t: 0 };
  if (t < SLOW_WORDS * SLOW_MS) return { j: Math.floor(t / SLOW_MS), t: (t % SLOW_MS) / SLOW_MS };
  const j = SLOW_WORDS + Math.floor((t - SLOW_WORDS * SLOW_MS) / FAST_MS);
  return j >= 40 ? { j: 40, t: 1 } : { j, t: ((t - SLOW_WORDS * SLOW_MS) % FAST_MS) / FAST_MS };
}

// A word drawn as a vertical column of 4 bytes.
function WordCol({ x, y, bytes, label, fill = C.card, cell = 34, opacity = 1 }) {
  return (
    <g opacity={opacity}>
      <text x={x + cell / 2} y={y - 10} textAnchor="middle" className="mono" fontSize={12.5} fill={C.ink} opacity={0.75}>
        {label}
      </text>
      {bytes.map((b, r) => (
        <g key={r}>
          <rect x={x} y={y + r * cell} width={cell} height={cell} fill={fill} stroke={C.ink} strokeWidth={1.5} />
          <text x={x + cell / 2} y={y + r * cell + cell * 0.63} textAnchor="middle" className="mono" fontSize={13} fill={C.ink}>
            {hex2(b)}
          </text>
        </g>
      ))}
    </g>
  );
}

export function SceneAesKeys({ trace, p, dur }) {
  const { j, t } = wordAt(p * dur);
  const shown = j < 0 ? 4 : 4 + j + (t > 0.85 ? 1 : 0);
  const step = trace.keySteps[Math.min(39, Math.max(0, j))];
  const cw = 20;
  const x0 = 500 - (44 * cw) / 2;
  const y0 = 132;
  const cur = j >= 0 && j < 40 ? step.i : -1;

  return (
    <g>
      <Hint>w[i] = w[i−1] ⊕ w[i−4] · every 4th word first goes through g = SubWord(RotWord) ⊕ Rcon</Hint>
      {Array.from({ length: 11 }, (_, r) => (
        <g key={r}>
          <text x={x0 + r * 4 * cw + 2 * cw} y={y0 - 8} textAnchor="middle" className="mono" fontSize={11} fill={C.ink} opacity={0.6}>
            K{r}
          </text>
          <rect x={x0 + r * 4 * cw} y={y0} width={4 * cw} height={4 * cw} fill="none" stroke={C.ink} strokeWidth={2} />
        </g>
      ))}
      {trace.words.map((w, i) => {
        const fill =
          i === cur ? C.yellow : i === cur - 1 ? C.blueLight : i === cur - 4 ? "#ffd6cc" : i % 4 === 0 && i > 0 ? C.faint : C.card;
        return (
          <g key={i} opacity={i < shown || i === cur ? 1 : 0.08}>
            {w.map((b, r) => (
              <g key={r}>
                <rect x={x0 + i * cw} y={y0 + r * cw} width={cw} height={cw} fill={fill} stroke={C.ink} strokeWidth={0.6} />
                <text x={x0 + i * cw + cw / 2} y={y0 + r * cw + 14} textAnchor="middle" className="mono" fontSize={8.5} fill={C.ink}>
                  {i === cur && t < 0.85 ? "" : hex2(b)}
                </text>
              </g>
            ))}
          </g>
        );
      })}

      {cur >= 0 && (
        <g>
          <text x={500} y={262} textAnchor="middle" className="display" fontSize={20} fill={C.ink}>
            w{cur} {step.g ? "— a g-word (first word of a round key)" : ""}
          </text>
          {step.g ? (
            <g>
              {[
                { label: `w${cur - 1}`, bytes: step.prev, fill: C.blueLight },
                { label: "RotWord", bytes: step.rot },
                { label: "SubWord", bytes: step.sub },
                { label: `⊕ Rcon ${hex2(step.rcon)}`, bytes: step.g },
                { label: `⊕ w${cur - 4}`, bytes: step.back, fill: "#ffd6cc" },
                { label: `= w${cur}`, bytes: step.w, fill: C.yellow },
              ].map((col, k) => (
                <g key={k}>
                  <WordCol x={170 + k * 112} y={320} bytes={col.bytes} label={col.label} fill={col.fill} opacity={appear(t, k * 0.13, k * 0.13 + 0.1)} />
                  {k < 5 && <Arrow x1={170 + k * 112 + 40} y1={388} x2={170 + k * 112 + 106} y2={388} color={C.red} opacity={appear(t, k * 0.13 + 0.08, k * 0.13 + 0.14)} />}
                </g>
              ))}
            </g>
          ) : (
            <g>
              <WordCol x={330} y={320} bytes={step.prev} label={`w${cur - 1}`} fill={C.blueLight} />
              <text x={410} y={395} textAnchor="middle" className="display" fontSize={26}>⊕</text>
              <WordCol x={450} y={320} bytes={step.back} label={`w${cur - 4}`} fill="#ffd6cc" opacity={appear(t, 0.15, 0.3)} />
              <text x={530} y={395} textAnchor="middle" className="display" fontSize={26}>=</text>
              <WordCol x={570} y={320} bytes={step.w} label={`w${cur}`} fill={C.yellow} opacity={appear(t, 0.4, 0.6)} />
            </g>
          )}
        </g>
      )}
      {j >= 40 && (
        <text x={500} y={380} textAnchor="middle" className="display" fontSize={26} fill={C.ink}>
          44 words = 11 round keys (K0 … K10)
        </text>
      )}
    </g>
  );
}

// ---------- one round operation, before → after ----------

const OP_INFO = {
  SubBytes: "swap every byte using the S-box",
  InvSubBytes: "swap every byte back using the inverse S-box",
  ShiftRows: "row r slides r places to the left",
  InvShiftRows: "row r slides r places to the right",
  MixColumns: "each column is multiplied by a fixed matrix (in GF(2⁸))",
  InvMixColumns: "each column is multiplied by the inverse matrix",
  AddRoundKey: "XOR every byte with the round key",
};

const BX = 70;
const AX = 706;
const GY = 200;
const CELL = 56;

// Draws operation `op` at progress t (0 → 1).
export function OpView({ op, t }) {
  const name = op.name;
  const isSub = name.endsWith("SubBytes");
  const isShift = name.endsWith("ShiftRows");
  const isMix = name.endsWith("MixColumns");
  const sweep = Math.min(15, Math.floor(clamp((t - 0.1) / 0.75) * 16));
  const col = Math.min(3, Math.floor(clamp((t - 0.1) / 0.75) * 4));
  const rowsDone = Math.floor(clamp((t - 0.1) / 0.7) * 4 + 0.001);

  // which output cells are visible yet
  const done = (k) => {
    if (t >= 0.85) return true;
    if (isShift) return k % 4 < rowsDone;
    if (isMix) return Math.floor(k / 4) <= col && t > 0.1;
    return k <= sweep && t > 0.1;
  };
  // for ShiftRows: colour each byte by the column it started in
  const srcCol = (k) => {
    const c = Math.floor(k / 4);
    const r = k % 4;
    return (c + (name === "ShiftRows" ? r : -r) + 4) % 4;
  };
  const fillBefore = (k) => (isShift ? COL_FILLS[Math.floor(k / 4)] : isMix && Math.floor(k / 4) === col ? C.yellow : undefined);
  const fillAfter = (k) => (!done(k) ? C.faint : isShift ? COL_FILLS[srcCol(k)] : isMix && Math.floor(k / 4) === col ? C.yellow : C.card);
  const markOne = (k) => !isShift && !isMix && t > 0.1 && t < 0.85 && k === sweep;

  return (
    <g>
      <text x={500} y={150} textAnchor="middle" className="display" fontSize={28} fill={C.blue}>
        {name}
      </text>
      <text x={500} y={176} textAnchor="middle" className="mono" fontSize={14.5} fill={C.ink} opacity={0.7}>
        {OP_INFO[name]}
      </text>
      <StateGrid x={BX} y={GY} bytes={op.before} cell={CELL} label="before" fill={fillBefore} mark={markOne} />
      <StateGrid
        x={AX}
        y={GY}
        bytes={op.after.map((b, k) => (done(k) ? b : 0))}
        cell={CELL}
        label="after"
        fill={fillAfter}
        mark={markOne}
      />
      {/* hide not-yet-computed bytes */}
      {op.after.map((_, k) =>
        done(k) ? null : (
          <rect key={k} x={AX + Math.floor(k / 4) * CELL + 2} y={GY + (k % 4) * CELL + 2} width={CELL - 4} height={CELL - 4} fill={C.faint} />
        ),
      )}

      <g transform="translate(500 0)">
        {isSub && <SboxPeek op={op} k={sweep} visible={t > 0.1 && t < 0.85} />}
        {isShift &&
          [0, 1, 2, 3].map((r) => (
            <text key={r} x={0} y={GY + r * CELL + 36} textAnchor="middle" className="mono" fontSize={16} fill={C.ink} opacity={r < rowsDone || t >= 0.85 ? 1 : 0.25}>
              row {r}: {r === 0 ? "no shift" : `${name === "ShiftRows" ? "←" : "→"} ${r}`}
            </text>
          ))}
        {isMix && <MixPeek op={op} col={col} inverse={name === "InvMixColumns"} visible={t > 0.1} />}
        {name === "AddRoundKey" && <KeyPeek op={op} k={sweep} visible={t > 0.1 && t < 0.85} />}
      </g>
      <Arrow x1={BX + 4 * CELL + 16} y1={GY + 2 * CELL} x2={BX + 4 * CELL + 46} y2={GY + 2 * CELL} color={C.red} width={3} />
      <Arrow x1={AX - 46} y1={GY + 2 * CELL} x2={AX - 16} y2={GY + 2 * CELL} color={C.red} width={3} />
    </g>
  );
}

// Mini 16×16 S-box: row = first hex digit, column = second.
function SboxPeek({ op, k, visible }) {
  const b = op.before[k];
  const r = b >> 4;
  const c = b & 15;
  const box = op.name === "SubBytes" ? SBOX : INV_SBOX;
  const s = 11;
  const x0 = -8 * s;
  const y0 = GY + 6;
  return (
    <g opacity={visible ? 1 : 0.35}>
      {Array.from({ length: 256 }, (_, i) => {
        const ir = i >> 4;
        const ic = i & 15;
        const hit = ir === r && ic === c;
        return (
          <rect
            key={i}
            x={x0 + ic * s}
            y={y0 + ir * s}
            width={s - 1}
            height={s - 1}
            fill={hit ? C.red : ir === r || ic === c ? C.yellow : C.faint}
          />
        );
      })}
      <text x={0} y={y0 + 16 * s + 26} textAnchor="middle" className="mono" fontSize={17} fill={C.ink}>
        {hex2(b)} → row {r.toString(16).toUpperCase()}, col {c.toString(16).toUpperCase()} → <tspan fill={C.red}>{hex2(box[b])}</tspan>
      </text>
    </g>
  );
}

// Matrix × column for MixColumns.
function MixPeek({ op, col, inverse, visible }) {
  const m = inverse ? INV_MIX : MIX;
  const s = 30;
  const y0 = GY + 10;
  const colBytes = [0, 1, 2, 3].map((r) => op.before[col * 4 + r]);
  const outBytes = [0, 1, 2, 3].map((r) => op.after[col * 4 + r]);
  return (
    <g opacity={visible ? 1 : 0.35} className="mono" fontSize={13} textAnchor="middle">
      {m.map((row, r) =>
        row.map((v, c) => (
          <text key={`${r}${c}`} x={-118 + c * s} y={y0 + r * s + 20} fill={C.ink}>
            {inverse ? hex2(v) : v}
          </text>
        )),
      )}
      <text x={-12} y={y0 + 70} fontSize={18} fill={C.ink}>×</text>
      {colBytes.map((b, r) => (
        <text key={r} x={20} y={y0 + r * s + 20} fill={C.blue}>
          {hex2(b)}
        </text>
      ))}
      <text x={52} y={y0 + 70} fontSize={18} fill={C.ink}>=</text>
      {outBytes.map((b, r) => (
        <text key={r} x={86} y={y0 + r * s + 20} fill={C.red} fontWeight="bold">
          {hex2(b)}
        </text>
      ))}
      <text x={0} y={y0 + 4 * s + 36} fontSize={14} fill={C.ink} opacity={0.7}>
        column {col}
      </text>
    </g>
  );
}

// before ⊕ key = after, for one byte, plus the round key grid.
function KeyPeek({ op, k, visible }) {
  return (
    <g>
      <StateGrid x={-60} y={GY + 30} bytes={op.key} cell={30} label={`round key K${op.keyIndex}`} fill={(i) => (i === k && visible ? "#ffd6cc" : C.card)} />
      <text x={0} y={GY + 190} textAnchor="middle" className="mono" fontSize={18} fill={C.ink} opacity={visible ? 1 : 0.35}>
        {hex2(op.before[k])} ⊕ {hex2(op.key[k])} = <tspan fill={C.red}>{hex2(op.after[k])}</tspan>
      </text>
    </g>
  );
}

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

// ---------- 6. output ----------

export function SceneAesOut({ trace, p }) {
  const dec = trace.mode === "decrypt";
  const cell = 62;
  const gx = 500 - 2 * cell;
  const row = rowLayout(16, { maxW: 50, gap: 5 });
  return (
    <g>
      <Hint>read the final state column by column</Hint>
      {trace.outputBytes.map((b, k) => {
        const m = appear(p, 0.1 + k * 0.03, 0.2 + k * 0.03);
        const x = lerp(gx + Math.floor(k / 4) * cell + 4, row.x(k), m);
        const y = lerp(130 + (k % 4) * cell + 4, 420, m);
        const w = lerp(cell - 8, row.w, m);
        return <Tile key={k} x={x} y={y} w={w} h={w} ch={hex2(b)} fill={C.yellow} shadow={m > 0 && m < 1 ? 3 : 0} />;
      })}
      <g opacity={appear(p, 0.75, 0.9)}>
        <text x={500} y={520} textAnchor="middle" className="display" fontSize={24} fill={C.ink}>
          {dec ? (trace.output === trace.outputHex ? "not printable text — shown as hex" : `“${trace.output}”`) : trace.outputHex}
        </text>
      </g>
    </g>
  );
}
