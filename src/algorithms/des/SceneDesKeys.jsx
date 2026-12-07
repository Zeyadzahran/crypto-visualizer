import { bitsToHex } from "./des";
import { Block } from "../../components/Block";
import { C, seg, lerp, clamp, easeOut, easeInOut } from "../../scenes/util";
import { DES_KEYS_INTRO_MS, desKeyStart, desKeyDuration } from "./pacing";

// Left: 16 subkeys grid (2 cols x 8 rows)
const SW = 212;
const SH = 42;
const GX = 36;
const GY = 114;
const slot = (i) => ({
  x: GX + Math.floor(i / 8) * 228,
  y: GY + (i % 8) * 53,
});

// Right: active key-schedule pipeline
const PX = 526;
const PW = 434;

// Scene 2: PC-1 strips 8 parity bits (64 → 56 into C0, D0), then 16 rounds of
// left circular shifts + PC-2 compression build K1..K16 (48 bits each).
export default function SceneDesKeys({ trace, local }) {
  const { keyBits, keySchedule } = trace;

  let k = -1;
  if (local >= DES_KEYS_INTRO_MS) {
    k = 0;
    while (k < 15 && local >= desKeyStart(k + 1)) k++;
  }
  const u = k >= 0 ? clamp((local - desKeyStart(k)) / desKeyDuration(k)) : 0;

  const shiftAnim = easeOut(seg(u, 0, 0.36));
  const pc2Anim = easeOut(seg(u, 0.36, 0.68));
  const flyBack = easeInOut(seg(u, 0.72, 0.96));
  const done = u >= 0.96;

  const builtUpTo = k === -1 ? -1 : done ? k : k - 1;
  const entry = k >= 0 ? keySchedule[k] : null;
  const prevC = k === 0 ? trace.C0 : k > 0 ? keySchedule[k - 1].C : trace.C0;
  const prevD = k === 0 ? trace.D0 : k > 0 ? keySchedule[k - 1].D : trace.D0;

  return (
    <g>
      {/* Left: 16 subkey slots */}
      {keySchedule.map((ks, i) => {
        const s = slot(i);
        const isCurrent = i === k;
        if (i > builtUpTo) {
          return (
            <g key={i}>
              <rect
                x={s.x}
                y={s.y}
                width={SW}
                height={SH}
                fill={isCurrent ? C.yellowLight : "none"}
                stroke={isCurrent ? C.ink : C.faint}
                strokeDasharray="4 3"
                strokeWidth={isCurrent ? 2 : 1}
              />
              <text x={s.x + 10} y={s.y + 26} className="mono" fontSize={12} fill={C.ink} opacity={0.35}>
                K{i + 1}
              </text>
            </g>
          );
        }
        return (
          <g key={i}>
            <Block x={s.x} y={s.y} w={SW} h={SH} fill={C.card} shadow={3} sw={2} />
            <text x={s.x + 8} y={s.y + 26} className="display" fontSize={13} fill={C.red}>
              K{i + 1}
            </text>
            <text x={s.x + 48} y={s.y + 26} className="mono" fontSize={14} fill={C.ink}>
              {ks.subkeyHex}
            </text>
          </g>
        );
      })}

      {/* Right panel: Intro PC-1 or active round key builder */}
      {k === -1 ? (
        <g opacity={easeOut(seg(local, 0, 500))}>
          <text x={PX} y={136} className="display" fontSize={22} fill={C.ink}>
            PC-1: drop 8 parity bits
          </text>
          <text x={PX} y={162} className="mono" fontSize={14} fill={C.ink} opacity={0.65}>
            64-bit key → 56 effective bits (C0 + D0)
          </text>

          {/* 8x8 key bit grid showing every 8th bit dimmed as parity */}
          {keyBits.map((bit, i) => {
            const col = i % 8;
            const row = Math.floor(i / 8);
            const isParity = col === 7;
            const drop = easeOut(seg(local, 450, 1100));
            const cx = PX + col * 42;
            const cy = 186 + row * 34;
            return (
              <g key={i} opacity={isParity ? 1 - drop * 0.72 : 1}>
                <rect
                  x={cx}
                  y={cy}
                  width={34}
                  height={28}
                  fill={isParity ? C.grey : bit ? C.blue : C.blueLight}
                  stroke={isParity ? C.red : C.ink}
                  strokeWidth={isParity ? 1.5 : 1.5}
                />
                <text
                  x={cx + 17}
                  y={cy + 19}
                  textAnchor="middle"
                  className="mono"
                  fontSize={13}
                  fill={isParity ? C.red : bit ? "#fff" : C.ink}
                >
                  {isParity && drop > 0.5 ? "×" : bit}
                </text>
              </g>
            );
          })}

          <text x={PX + 7 * 42 + 17} y={474} textAnchor="middle" className="mono" fontSize={12} fill={C.red}>
            parity
          </text>

          <g opacity={easeOut(seg(local, 900, 1450))}>
            <Block x={PX} y={492} w={206} h={46} fill={C.blueLight} stroke={C.blue} shadow={3} />
            <text x={PX + 12} y={520} className="mono" fontSize={14} fill={C.ink}>
              C0 = {bitsToHex(trace.C0)}
            </text>
            <Block x={PX + 224} y={492} w={206} h={46} fill="#ffd6cc" stroke={C.red} shadow={3} />
            <text x={PX + 236} y={520} className="mono" fontSize={14} fill={C.ink}>
              D0 = {bitsToHex(trace.D0)}
            </text>
          </g>
        </g>
      ) : (
        <g>
          <text x={PX} y={136} className="display" fontSize={24} fill={C.ink}>
            building K{entry.round}
          </text>
          <text x={PX + PW} y={136} textAnchor="end" className="mono" fontSize={15} fill={C.red}>
            shift ≪ {entry.shift} bit{entry.shift > 1 ? "s" : ""}
          </text>

          {/* C half (28 bits) */}
          <text x={PX} y={176} className="mono" fontSize={13} fill={C.blue}>
            C{entry.round} (28 bits) ← C{entry.round - 1} ≪ {entry.shift}
          </text>
          <Block x={PX} y={186} w={PW} h={64} fill={C.blueLight} stroke={C.blue} shadow={4} />
          <BitStrip
            bits={shiftAnim > 0.5 ? entry.C : prevC}
            x={PX + 10}
            y={198}
            w={PW - 20}
            h={22}
            onColor={C.blue}
          />
          <text x={PX + 12} y={240} className="mono" fontSize={14} fill={C.ink}>
            0x{bitsToHex(shiftAnim > 0.5 ? entry.C : prevC)}
          </text>

          {/* D half (28 bits) */}
          <text x={PX} y={282} className="mono" fontSize={13} fill={C.red}>
            D{entry.round} (28 bits) ← D{entry.round - 1} ≪ {entry.shift}
          </text>
          <Block x={PX} y={292} w={PW} h={64} fill="#ffd6cc" stroke={C.red} shadow={4} />
          <BitStrip
            bits={shiftAnim > 0.5 ? entry.D : prevD}
            x={PX + 10}
            y={304}
            w={PW - 20}
            h={22}
            onColor={C.red}
          />
          <text x={PX + 12} y={346} className="mono" fontSize={14} fill={C.ink}>
            0x{bitsToHex(shiftAnim > 0.5 ? entry.D : prevD)}
          </text>

          {/* PC-2 arrow */}
          <g opacity={pc2Anim}>
            <line x1={PX + PW / 2} y1={362} x2={PX + PW / 2} y2={420} stroke={C.ink} strokeWidth={3} />
            <Block x={PX + PW / 2 - 96} y={376} w={192} h={34} fill={C.card} shadow={3} />
            <text x={PX + PW / 2} y={398} textAnchor="middle" className="mono" fontSize={13} fill={C.ink}>
              PC-2 (56 → 48 bits)
            </text>
          </g>

          {/* Resulting K{round} flying back into the left table */}
          {pc2Anim > 0 && !done && (() => {
            const target = slot(k);
            const fx = lerp(PX + 40, target.x, flyBack);
            const fy = lerp(436, target.y, flyBack);
            const fw = lerp(PW - 80, SW, flyBack);
            const fh = lerp(64, SH, flyBack);
            return (
              <g opacity={pc2Anim}>
                <Block x={fx} y={fy} w={fw} h={fh} fill={C.yellow} shadow={4} />
                <text
                  x={fx + fw / 2}
                  y={fy + fh / 2 + 6}
                  textAnchor="middle"
                  className="mono"
                  fontSize={lerp(20, 14, flyBack)}
                  fill={C.ink}
                >
                  K{entry.round} = {entry.subkeyHex}
                </text>
              </g>
            );
          })()}
        </g>
      )}
    </g>
  );
}

function BitStrip({ bits, x, y, w, h, onColor }) {
  const step = w / bits.length;
  return (
    <g>
      {bits.map((b, i) => (
        <rect
          key={i}
          x={x + i * step}
          y={y}
          width={Math.max(2, step - 2)}
          height={h}
          fill={b ? onColor : C.card}
          stroke={C.ink}
          strokeWidth={0.8}
        />
      ))}
    </g>
  );
}
