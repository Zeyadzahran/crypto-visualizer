import { useEffect, useMemo, useState } from "react";
import { sha256Trace, toHex32 } from "../crypto/sha256";
import { ALPHABET, HILL_PRESETS, hillTrace } from "../crypto/hill";
import { DES_PRESETS, desTrace, parseBlock64 } from "../crypto/des";
import { Block } from "../viz/Block";
import { C } from "../viz/util";
import { initialKeys } from "../viz/ciphers";

// Home card preview for a classical cipher: loops one of its real stage scenes
// (picked in ciphers.js) on the cipher's sample message. The viewBox trims the
// stage edges and matches the other cards' 1.4 : 1 shape.
export function ScenePreview({ cipher }) {
  const sec = useLiveSeconds();
  const keys = useMemo(() => initialKeys(cipher), [cipher]);
  const trace = useMemo(() => cipher.trace(cipher.sample, keys, "encrypt"), [cipher, keys]);
  const scene = useMemo(
    () => cipher.scenes(trace).find((s) => s.id === cipher.preview),
    [cipher, trace],
  );
  const View = scene.View;
  return (
    <svg viewBox="30 0 940 671" className="card-svg" aria-hidden="true">
      <View trace={trace} p={((sec * 1000) % scene.dur) / scene.dur} keys={keys} dur={scene.dur} />
    </svg>
  );
}

// Live, looping previews shown inside the home page cards. Each one runs the
// real algorithm on a sample word that changes every 6 seconds.
// All three share the same viewBox size (274 × 196) so the cards line up.

const SAMPLES = ["CRYPTO", "FEISTEL", "MATRIX", "CIPHER", "XRAY!!"];
const encoder = new TextEncoder();

// Seconds since the component mounted, updated every animation frame.
function useLiveSeconds() {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    let raf;
    let t0 = null;
    const tick = (now) => {
      if (t0 === null) t0 = now;
      setSec((now - t0) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return sec;
}

const sampleWord = (sec) => SAMPLES[Math.floor(sec / 6) % SAMPLES.length];

function PreviewSvg({ viewBox, children }) {
  return (
    <svg viewBox={viewBox} className="card-svg" aria-hidden="true">
      {children}
    </svg>
  );
}

// Point along a polyline at normalized progress t in [0, 1]
function pointOnPath(pts, t) {
  let total = 0;
  const lens = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    lens.push(d);
    total += d;
  }
  let target = (((t % 1) + 1) % 1) * total;
  for (let i = 0; i < lens.length; i++) {
    if (target <= lens[i] || i === lens.length - 1) {
      const f = lens[i] === 0 ? 0 : target / lens[i];
      return [
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f,
      ];
    }
    target -= lens[i];
  }
  return pts[0];
}

function PulsePacket({ pts, t, color = C.red, size = 6 }) {
  const [x, y] = pointOnPath(pts, t);
  return (
    <rect x={x - size / 2} y={y - size / 2} width={size} height={size} fill={color} stroke={C.ink} strokeWidth={1.6} />
  );
}

const polyPoints = (pts) => pts.map((p) => p.join(",")).join(" ");

// SHA-256: padded block bits, working registers a..h, round progress, digest.
export function ShaPreview() {
  const sec = useLiveSeconds();
  const word = sampleWord(sec);
  const sha = useMemo(() => sha256Trace(encoder.encode(word)), [word]);
  const roundIdx = Math.floor(sec * 5.5) % 64;
  const round = sha.blocks[0].rounds[roundIdx];

  return (
    <PreviewSvg viewBox="129 104 274 196">
      <text x={154} y={120} className="mono" fontSize={10} fill={C.ink} opacity={0.65}>
        512-BIT BLOCK
      </text>
      <text x={378} y={120} textAnchor="end" className="mono" fontSize={11} fill={C.red}>
        R{String(roundIdx + 1).padStart(2, "0")}/64
      </text>
      {Array.from({ length: 64 }, (_, idx) => {
        const col = idx % 16;
        const row = Math.floor(idx / 16);
        const byteIdx = (idx + roundIdx) % 64;
        const bit = (sha.padded[byteIdx] >> (7 - (idx % 8))) & 1;
        const isMarker = idx === sha.bytes.length;
        const fill = isMarker
          ? C.red
          : idx > 55
            ? bit
              ? C.yellowDark
              : C.yellowLight
            : bit
              ? C.blue
              : C.blueLight;
        return (
          <rect
            key={idx}
            x={154 + col * 14}
            y={126 + row * 13}
            width={11.5}
            height={10.5}
            fill={fill}
            stroke={C.ink}
            strokeWidth={0.7}
          />
        );
      })}

      <text x={154} y={194} className="mono" fontSize={10} fill={C.ink} opacity={0.65}>
        REGISTERS a..h
      </text>
      {["a", "b", "c", "d", "e", "f", "g", "h"].map((reg, i) => {
        const rx = 154 + i * 28.2;
        const fill = i === 0 ? C.yellow : i === 4 ? C.red : C.card;
        return (
          <g key={reg}>
            <Block x={rx} y={200} w={24} h={42} fill={fill} sw={1.6} shadow={2} />
            <text x={rx + 12} y={216} textAnchor="middle" className="display" fontSize={11} fill={i === 4 ? "#fff" : C.ink}>
              {reg}
            </text>
            <text x={rx + 12} y={233} textAnchor="middle" className="mono" fontSize={9.5} fill={i === 4 ? C.yellow : C.ink}>
              {toHex32(round.after[i]).slice(0, 2)}
            </text>
          </g>
        );
      })}

      <rect x={154} y={254} width={224} height={8} fill={C.grey} stroke={C.ink} strokeWidth={1.2} />
      <rect x={154} y={254} width={(224 * (roundIdx + 1)) / 64} height={8} fill={C.red} />

      <rect x={154} y={270} width={224} height={22} fill={C.ink} />
      <text x={162} y={285} className="mono" fontSize={11} fill={C.yellow}>
        {sha.hash.slice(0, 22)}…
      </text>
    </PreviewSvg>
  );
}

// Hill cipher: 3×3 key matrix with the active row, a mod-26 wheel, and the output.
export function HillPreview() {
  const sec = useLiveSeconds();
  const word = sampleWord(sec);
  const hill = useMemo(() => hillTrace(word, HILL_PRESETS[2].matrix, "encrypt"), [word]);
  const blk = hill.blocks[Math.floor(sec * 1.1) % Math.max(1, hill.blocks.length)];
  const rowIdx = Math.floor(sec * 3.3) % 3;
  const activeRow = blk ? blk.rows[rowIdx] : null;
  const wheelAngle = activeRow ? -(activeRow.modVal * (360 / 26)) : 0;

  return (
    <PreviewSvg viewBox="404 104 274 196">
      <text x={424} y={120} className="mono" fontSize={10} fill={C.ink} opacity={0.65}>
        3×3 KEY MATRIX K
      </text>
      <path d="M 426 128 L 420 128 L 420 222 L 426 222" fill="none" stroke={C.ink} strokeWidth={2.2} />
      <path d="M 520 128 L 526 128 L 526 222 L 520 222" fill="none" stroke={C.ink} strokeWidth={2.2} />
      {hill.keyMatrix.map((row, r) =>
        row.map((val, c) => {
          const cx = 427 + c * 31;
          const cy = 130 + r * 31;
          const isActive = r === rowIdx;
          const rowColor = r === 0 ? C.red : r === 1 ? C.blue : "#8b3dff";
          return (
            <g key={`${r}-${c}`}>
              <rect
                x={cx}
                y={cy}
                width={27}
                height={27}
                fill={isActive ? rowColor : C.card}
                stroke={isActive ? C.ink : rowColor}
                strokeWidth={isActive ? 2 : 1.3}
              />
              <text x={cx + 13.5} y={cy + 18} textAnchor="middle" className="mono" fontSize={12} fill={isActive ? "#fff" : C.ink}>
                {val}
              </text>
            </g>
          );
        }),
      )}

      {/* Rotating mod-26 wheel; the pointer at the top marks the current letter */}
      <g transform="translate(604 182)">
        <polygon points="0,-58 -6,-68 6,-68" fill={C.red} stroke={C.ink} strokeWidth={1.5} />
        <g transform={`rotate(${wheelAngle})`}>
          <circle cx={0} cy={0} r={54} fill={C.yellow} stroke={C.ink} strokeWidth={2.4} />
          <circle cx={0} cy={0} r={34} fill={C.card} stroke={C.ink} strokeWidth={2} />
          {Array.from(ALPHABET, (ch, idx) => {
            const a = (idx / 26) * Math.PI * 2 - Math.PI / 2;
            const active = activeRow && idx === activeRow.modVal;
            return (
              <text
                key={ch}
                x={Math.cos(a) * 44}
                y={Math.sin(a) * 44 + 3}
                textAnchor="middle"
                className="mono"
                fontSize={active ? 10 : 7.5}
                fontWeight={active ? "bold" : "normal"}
                fill={active ? C.red : C.ink}
              >
                {ch}
              </text>
            );
          })}
        </g>
        <circle cx={0} cy={0} r={24} fill={C.ink} />
        <text x={0} y={-2} textAnchor="middle" className="display" fontSize={18} fill={C.yellow}>
          {activeRow ? activeRow.outChar : "A"}
        </text>
        <text x={0} y={13} textAnchor="middle" className="mono" fontSize={9.5} fill={C.card}>
          ={activeRow ? activeRow.modVal : 0}
        </text>
      </g>

      <text x={422} y={248} className="mono" fontSize={11} fill={C.blue}>
        {activeRow
          ? `row${rowIdx + 1}·P = ${activeRow.rawSum} ≡ ${activeRow.modVal} (${activeRow.outChar})`
          : "K · P mod 26"}
      </text>
      <rect x={422} y={264} width={240} height={26} fill={C.ink} />
      <text x={432} y={281} className="mono" fontSize={12} fill={C.yellow}>
        {hill.paddedText} → {hill.output}
      </text>
    </PreviewSvg>
  );
}

// Feistel wires inside the DES preview, used for the moving signal pulses
const W_R_TO_F = [[926, 134], [926, 186], [878, 186]];
const W_F_TO_XOR = [[796, 186], [758, 186]];
const W_L_TO_XOR = [[744, 134], [744, 172]];
const W_CROSS_R = [[926, 186], [744, 240]];
const W_CROSS_L = [[744, 200], [926, 240]];

// DES: one Feistel round at a time — L/R halves, F-function S-boxes, XOR, and the output.
export function DesPreview() {
  const sec = useLiveSeconds();
  const word = sampleWord(sec);
  const des = useMemo(
    () => desTrace(parseBlock64(word.padEnd(8, "!"), "ascii"), parseBlock64(DES_PRESETS[1].key, "ascii"), "encrypt"),
    [word],
  );
  const roundIdx = Math.floor(sec * 2.6) % 16;
  const r = des.rounds[roundIdx];
  const phase = (sec * 2.6) % 1;

  return (
    <PreviewSvg viewBox="698 104 274 196">
      <Block x={706} y={112} w={76} h={24} fill={C.blueLight} stroke={C.blue} sw={1.6} shadow={2} />
      <text x={744} y={128} textAnchor="middle" className="mono" fontSize={10.5} fill={C.ink}>
        L:{r.L_inHex.slice(0, 6)}
      </text>
      <text x={835} y={128} textAnchor="middle" className="mono" fontSize={11} fill={C.red}>
        R{String(roundIdx + 1).padStart(2, "0")}/16
      </text>
      <Block x={888} y={112} w={76} h={24} fill="#ffd6cc" stroke={C.red} sw={1.6} shadow={2} />
      <text x={926} y={128} textAnchor="middle" className="mono" fontSize={10.5} fill={C.ink}>
        R:{r.R_inHex.slice(0, 6)}
      </text>

      <polyline points={polyPoints(W_R_TO_F)} fill="none" stroke={C.red} strokeWidth={2} />
      <polyline points={polyPoints(W_F_TO_XOR)} fill="none" stroke={C.red} strokeWidth={2} />
      <polyline points={polyPoints(W_L_TO_XOR)} fill="none" stroke={C.blue} strokeWidth={2} />
      <line x1={926} y1={186} x2={744} y2={240} stroke={C.ink} strokeWidth={1.8} strokeDasharray="4 3" />
      <line x1={744} y1={200} x2={926} y2={240} stroke={C.ink} strokeWidth={2} />

      <PulsePacket pts={W_R_TO_F} t={phase * 2} color={C.red} />
      <PulsePacket pts={W_F_TO_XOR} t={phase * 2 + 0.3} color={C.yellow} />
      <PulsePacket pts={W_CROSS_R} t={phase} color={C.blue} />
      <PulsePacket pts={W_CROSS_L} t={phase} color={C.yellow} />

      <circle cx={744} cy={186} r={13} fill={C.yellow} stroke={C.ink} strokeWidth={2} />
      <text x={744} y={191} textAnchor="middle" className="display" fontSize={17} fill={C.ink}>
        ⊕
      </text>

      <Block x={796} y={158} w={82} h={54} fill={C.card} stroke={C.red} sw={2} shadow={3} />
      <text x={837} y={173} textAnchor="middle" className="mono" fontSize={10} fill={C.red}>
        F(R, K{r.keyNum})
      </text>
      {r.sboxLookups.map((sb, i) => (
        <rect
          key={sb.box}
          x={801 + (i % 4) * 18.5}
          y={178 + Math.floor(i / 4) * 15}
          width={15}
          height={12}
          fill={(roundIdx + i) % 3 === 0 ? C.yellow : C.blueLight}
          stroke={C.ink}
          strokeWidth={1}
        />
      ))}

      <Block x={706} y={238} w={76} h={24} fill={C.blueLight} stroke={C.blue} sw={1.6} shadow={2} />
      <text x={744} y={254} textAnchor="middle" className="mono" fontSize={10.5} fill={C.ink}>
        {r.L_outHex.slice(0, 8)}
      </text>
      <Block x={888} y={238} w={76} h={24} fill={C.yellow} sw={1.6} shadow={2} />
      <text x={926} y={254} textAnchor="middle" className="mono" fontSize={10.5} fill={C.ink}>
        {r.R_outHex.slice(0, 8)}
      </text>

      <rect x={706} y={270} width={258} height={22} fill={C.ink} />
      <text x={714} y={285} className="mono" fontSize={11} fill={C.yellow}>
        FP → 0x{des.outputHex}
      </text>
    </PreviewSvg>
  );
}
