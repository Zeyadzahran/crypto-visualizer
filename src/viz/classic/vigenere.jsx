import { memo } from "react";
import { ALPHABET } from "../../crypto/mod26";
import { C, appear, rowLayout, stepAt } from "../util";
import { Hint, Note, Tile } from "../parts";

const KEY_FILLS = [C.blueLight, "#ffd6cc"];

// Vigenère scene 1: the key repeats under the message.
export function SceneVigKey({ trace, p }) {
  const { steps } = trace;
  if (steps.length === 0) return <Note>type letters A–Z to start</Note>;
  const { w, x } = rowLayout(steps.length, { maxW: 64, gap: 8 });
  const h = Math.min(78, w * 1.3);
  return (
    <g>
      <Hint>key “{trace.key}” repeats until it covers the message</Hint>
      <text x={40} y={215} className="mono" fontSize={14} fill={C.ink} opacity={0.6}>
        {trace.mode === "decrypt" ? "cipher" : "text"}
      </text>
      <text x={40} y={345} className="mono" fontSize={14} fill={C.ink} opacity={0.6}>
        key
      </text>
      {steps.map((s, i) => {
        const show = appear(p, 0.2 + (i / steps.length) * 0.6, 0.28 + (i / steps.length) * 0.6);
        const lap = Math.floor(i / trace.key.length);
        return (
          <g key={i}>
            <Tile x={x(i)} y={180} w={w} h={h} ch={s.ch} sub={s.x} opacity={appear(p, 0, 0.15)} />
            <Tile x={x(i)} y={310} w={w} h={h} ch={s.kch} sub={s.k} fill={KEY_FILLS[lap % 2]} opacity={show} />
          </g>
        );
      })}
      <text x={500} y={470} textAnchor="middle" className="mono" fontSize={17} fill={C.ink} opacity={appear(p, 0.85, 0.95) * 0.75}>
        {trace.mode === "decrypt" ? "each letter shifts back by the key letter under it" : "each letter shifts forward by the key letter under it"}
      </text>
    </g>
  );
}

// 26 × 26 table: row = key letter, each row is the alphabet shifted by that letter.
const CELL = 17;
const TX = 58;
const TY = 112;
const Tableau = memo(function Tableau() {
  const letters = [...ALPHABET];
  return (
    <g className="mono" fontSize={10.5} textAnchor="middle">
      {letters.map((ch, c) => (
        <text key={`h${c}`} x={TX + c * CELL + CELL / 2} y={TY - 5} fill={C.ink} fontWeight="bold">
          {ch}
        </text>
      ))}
      {letters.map((ch, r) => (
        <g key={`r${r}`}>
          <text x={TX - 9} y={TY + r * CELL + 12.5} fill={C.ink} fontWeight="bold">
            {ch}
          </text>
          {letters.map((_, c) => (
            <text key={c} x={TX + c * CELL + CELL / 2} y={TY + r * CELL + 12.5} fill={C.ink} opacity={0.55}>
              {ALPHABET[(r + c) % 26]}
            </text>
          ))}
        </g>
      ))}
    </g>
  );
});

// Vigenère scene 2: look each letter up in the table.
export function SceneVigTable({ trace, p }) {
  const { steps } = trace;
  if (steps.length === 0) return <Note>type letters A–Z to start</Note>;
  const dec = trace.mode === "decrypt";
  const { i, t } = stepAt(p, steps.length);
  const s = steps[i];
  // encrypt: column = plain letter; decrypt: column = the answer (found by scanning the key row)
  const col = dec ? s.y : s.x;
  const rowA = appear(t, 0, 0.2);
  const colA = appear(t, 0.2, 0.45);
  const hitA = appear(t, 0.45, 0.6);
  // long messages show a sliding window of 12 letters around the current one
  const n = steps.length;
  const shownN = Math.min(n, 12);
  const start = Math.max(0, Math.min(i - 5, n - shownN));
  const { w, x } = rowLayout(shownN, { x0: 560, width: 400, maxW: 30, gap: 4 });

  return (
    <g>
      <rect x={TX} y={TY + s.k * CELL} width={26 * CELL} height={CELL} fill={C.blueLight} opacity={rowA} />
      <rect x={TX + col * CELL} y={TY} width={CELL} height={26 * CELL} fill="#ffd6cc" opacity={colA} />
      <Tableau />
      <rect x={TX + col * CELL} y={TY + s.k * CELL} width={CELL} height={CELL} fill={C.red} stroke={C.ink} strokeWidth={2} opacity={hitA} />
      <text x={TX + col * CELL + CELL / 2} y={TY + s.k * CELL + 12.5} textAnchor="middle" className="mono" fontSize={11} fontWeight="bold" fill="#fff" opacity={hitA}>
        {dec ? s.ch : s.out}
      </text>

      {/* right panel: the three rows (text / key / result) */}
      {[
        { label: dec ? "cipher" : "text", list: steps.map((st) => st.ch) },
        { label: "key", list: steps.map((st) => st.kch) },
        { label: dec ? "plain" : "cipher", list: steps.map((st) => st.out), out: true },
      ].map((row, r) => (
        <g key={row.label}>
          <text x={560} y={136 + r * 52} className="mono" fontSize={12} fill={C.ink} opacity={0.6}>
            {row.label}
          </text>
          {row.list.slice(start, start + shownN).map((ch, j) => {
            const k = start + j;
            const shown = !row.out || k < i || (k === i && t > 0.75);
            return (
              <Tile
                key={k}
                x={x(j)}
                y={142 + r * 52}
                w={w}
                h={32}
                ch={shown ? ch : ""}
                shadow={0}
                size={Math.min(18, w * 0.6)}
                fill={k === i ? (row.out ? C.red : C.yellow) : C.card}
                color={k === i && row.out ? "#fff" : C.ink}
                opacity={shown ? 1 : 0.35}
              />
            );
          })}
        </g>
      ))}
      {n > shownN && (
        <text x={760} y={318} textAnchor="middle" className="mono" fontSize={12} fill={C.ink} opacity={0.6}>
          letter {i + 1} of {n}
        </text>
      )}

      {/* the lookup, large enough to read on a phone. encrypt: row × column → cell; decrypt: find the cell in the row → its column */}
      <g opacity={rowA}>
        <Tile x={580} y={340} w={84} h={84} ch={s.kch} fill={C.blueLight} shadow={0} />
      </g>
      <text x={692} y={392} textAnchor="middle" className="display" fontSize={34} fill={C.ink} opacity={colA}>
        ×
      </text>
      <g opacity={colA}>
        <Tile x={720} y={340} w={84} h={84} ch={s.ch} fill="#ffd6cc" shadow={0} />
      </g>
      <text x={832} y={392} textAnchor="middle" className="display" fontSize={34} fill={C.ink} opacity={hitA}>
        →
      </text>
      <g opacity={hitA}>
        <Tile x={860} y={340} w={84} h={84} ch={s.out} fill={C.red} color="#fff" shadow={0} />
      </g>
      {[
        ["row = key", rowA],
        [dec ? "find it" : "column = text", colA],
        [dec ? "its column" : "they meet", hitA],
      ].map(([label, op], k) => (
        <text key={label} x={622 + k * 140} y={448} textAnchor="middle" className="mono" fontSize={14} fill={C.ink} opacity={0.7 * op}>
          {label}
        </text>
      ))}
      <text x={760} y={500} textAnchor="middle" className="display" fontSize={34} fill={C.ink} opacity={hitA}>
        {dec ? `${s.x} − ${s.k} = ${s.raw}` : `${s.x} + ${s.k} = ${s.raw}`}
      </text>
      <text x={760} y={542} textAnchor="middle" className="mono" fontSize={24} fill={C.blue} opacity={appear(t, 0.55, 0.7)}>
        mod 26 = {s.y} → {s.out}
      </text>
    </g>
  );
}
