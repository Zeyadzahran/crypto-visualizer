import { hex2 } from "../../crypto/aes";
import { C, appear } from "../util";
import { Arrow, Hint } from "../parts";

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
