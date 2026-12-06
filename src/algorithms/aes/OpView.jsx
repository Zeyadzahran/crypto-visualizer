import { INV_MIX, INV_SBOX, MIX, SBOX, hex2 } from "./aes";
import { C, clamp } from "../../scenes/util";
import { Arrow } from "../../components/parts";
import { COL_FILLS } from "./colors";
import StateGrid from "./StateGrid";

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
export default function OpView({ op, t }) {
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
