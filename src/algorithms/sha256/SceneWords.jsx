import { toHex32, sigma0, sigma1 } from "./sha256";
import { Block } from "../../components/Block";
import { C, seg, lerp, clamp, easeOut, easeInOut } from "../../scenes/util";
import { WORDS_INTRO_MS, wordStart, wordDuration } from "./pacing";

// ---------- left: the 64-word grid ----------
const CW = 62;
const CH = 40;
const GX = 36;
const GY = 112;
const slot = (t) => ({ x: GX + (t % 8) * 68, y: GY + Math.floor(t / 8) * 47 });

// ---------- right: the adding panel ----------
const LABEL_X = 598;
const IN_X = 670; // where a word lands first
const OUT_X = 856; // the column that gets added up
const BW = 104;
const BH = 42;
const rowY = (i) => 140 + i * 62;
const SUM_Y = rowY(4) + 16;

// The four parts of W[t] = σ1(W[t-2]) + W[t-7] + σ0(W[t-15]) + W[t-16]
const PARTS = [
  { off: 2, fn: "σ1", color: C.red },
  { off: 7, fn: null, color: "#16a34a" },
  { off: 15, fn: "σ0", color: C.blue },
  { off: 16, fn: null, color: "#8b3dff" },
];

// Scene 3: W0..W15 come from the block, then each new word is built in front
// of you: its 4 source words fly over, σ0/σ1 get applied, everything is added,
// and the result flies back into the grid.
export default function SceneWords({ trace, local }) {
  const W = trace.blocks[0].W;

  // which word is being built (k = 0 → W16), and how far along (u: 0 → 1)
  let k = -1;
  if (local >= WORDS_INTRO_MS) {
    k = 0;
    while (k < 47 && local >= wordStart(k + 1)) k++;
  }
  const t = k >= 0 ? 16 + k : null;
  const u = k >= 0 ? clamp((local - wordStart(k)) / wordDuration(k)) : 0;

  const fly = easeInOut(seg(u, 0, 0.25)); // sources fly into the panel
  const mix = easeOut(seg(u, 0.25, 0.5)); // σ applied / plain words slide right
  const sum = easeOut(seg(u, 0.5, 0.68)); // add them up
  const back = easeInOut(seg(u, 0.72, 0.95)); // result flies back to the grid
  const done = u >= 0.95;

  const builtUpTo = t === null ? 15 : done ? t : t - 1; // last word shown in the grid
  const colorOf = {};
  if (t !== null) PARTS.forEach((p) => (colorOf[t - p.off] = p.color));

  return (
    <g>
      {/* grid */}
      {W.map((w, i) => {
        const s = slot(i);
        const start = (i / 16) * WORDS_INTRO_MS * 0.8;
        const introA = i < 16 ? easeOut(seg(local, start, start + 250)) : 1;
        if (i > builtUpTo || introA <= 0) {
          const isTarget = i === t;
          return (
            <rect
              key={i}
              x={s.x}
              y={s.y}
              width={CW}
              height={CH}
              fill={isTarget ? C.yellowLight : "none"}
              stroke={isTarget ? C.ink : C.faint}
              strokeDasharray="4 3"
              strokeWidth={isTarget ? 2 : 1}
            />
          );
        }
        const src = colorOf[i];
        return (
          <g key={i} opacity={introA}>
            <Block x={s.x} y={s.y} w={CW} h={CH} fill={i < 16 ? C.blueLight : C.card} shadow={3} sw={src ? 4 : 2} stroke={src ?? C.ink} />
            <text x={s.x + 5} y={s.y + 13} className="mono" fontSize={9} fill={C.ink} opacity={0.55}>W{i}</text>
            <text x={s.x + 5} y={s.y + 31} className="mono" fontSize={11} fill={C.ink}>{toHex32(w)}</text>
          </g>
        );
      })}

      {/* panel */}
      {t === null ? (
        <text x={LABEL_X} y={rowY(1)} className="mono" fontSize={17} fill={C.ink} opacity={easeOut(seg(local, 200, 700))}>
          <tspan x={LABEL_X}>W0 – W15: copied</tspan>
          <tspan x={LABEL_X} dy={26}>straight from the block</tspan>
        </text>
      ) : (
        <g>
          <text x={LABEL_X} y={112} className="display" fontSize={22} fill={C.ink}>
            building W{t}
          </text>

          {PARTS.map((p, i) => {
            const srcIndex = t - p.off;
            const x0 = W[srcIndex];
            const value = p.fn === "σ1" ? sigma1(x0) : p.fn === "σ0" ? sigma0(x0) : x0;
            const y = rowY(i);
            const s = slot(srcIndex);
            // flying copy: from the grid cell to the panel
            const fx = lerp(s.x, IN_X, fly);
            const fy = lerp(s.y, y, fly);
            const fw = lerp(CW, BW, fly);
            const fh = lerp(CH, BH, fly);
            // plain words slide on to the adding column; σ words stay and produce a result there
            const boxX = p.fn ? fx : lerp(fx, OUT_X, mix);
            return (
              <g key={i}>
                <text x={LABEL_X} y={y + 27} className="mono" fontSize={14} fill={p.color} opacity={fly}>
                  {p.fn ? `${p.fn}(W${srcIndex})` : `W${srcIndex}`}
                </text>
                <Block x={boxX} y={fy} w={fw} h={fh} fill={C.card} shadow={3} stroke={p.color} sw={3} />
                <text x={boxX + fw / 2} y={fy + fh / 2 + 5} textAnchor="middle" className="mono" fontSize={lerp(11, 15, fly)} fill={C.ink}>
                  {toHex32(x0)}
                </text>

                {p.fn && mix > 0 && (
                  <g opacity={mix}>
                    <text x={(IN_X + BW + OUT_X) / 2} y={y + 27} textAnchor="middle" className="mono" fontSize={14} fill={p.color}>
                      →{p.fn}→
                    </text>
                    <Block x={OUT_X} y={y} w={BW} h={BH} fill={C.card} shadow={3} stroke={p.color} sw={3} />
                    <text x={OUT_X + BW / 2} y={y + 26} textAnchor="middle" className="mono" fontSize={15} fill={C.ink}>
                      {toHex32(value)}
                    </text>
                  </g>
                )}
                {i > 0 && (
                  <text x={OUT_X - 14} y={y + 27} textAnchor="middle" className="display" fontSize={18} fill={C.ink} opacity={sum}>
                    +
                  </text>
                )}
              </g>
            );
          })}

          {/* sum line, then the result flies back into the grid */}
          <g opacity={sum}>
            <line x1={OUT_X - 26} x2={OUT_X + BW + 8} y1={SUM_Y - 8} y2={SUM_Y - 8} stroke={C.ink} strokeWidth={3} />
            <text x={OUT_X - 12} y={SUM_Y + 27} textAnchor="end" className="mono" fontSize={15} fill={C.ink}>
              W{t} =
            </text>
            <text x={OUT_X + BW} y={SUM_Y + 72} textAnchor="end" className="mono" fontSize={12} fill={C.ink} opacity={0.55}>
              (+ wraps at 2³²)
            </text>
          </g>
          {sum > 0 && (
            <ResultBox
              x={lerp(OUT_X, slot(t).x, back)}
              y={lerp(SUM_Y, slot(t).y, back)}
              w={lerp(BW, CW, back)}
              h={lerp(BH, CH, back)}
              fontSize={lerp(15, 11, back)}
              value={W[t]}
              opacity={sum}
            />
          )}
        </g>
      )}
    </g>
  );
}

function ResultBox({ x, y, w, h, fontSize, value, opacity }) {
  return (
    <g opacity={opacity}>
      <Block x={x} y={y} w={w} h={h} fill={C.yellow} shadow={3} />
      <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" className="mono" fontSize={fontSize} fill={C.ink}>
        {toHex32(value)}
      </text>
    </g>
  );
}
