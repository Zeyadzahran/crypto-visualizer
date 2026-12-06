import { useEffect, useMemo, useState } from "react";
import { sha256Trace, toHex32 } from "../crypto/sha256";
import { ALPHABET, HILL_PRESETS, hillTrace } from "../crypto/hill";
import { DES_PRESETS, desTrace, parseBlock64 } from "../crypto/des";
import { Block } from "../viz/Block";
import { C } from "../viz/util";

const SAMPLES = ["CRYPTO", "FEISTEL", "MATRIX", "CIPHER", "XRAY!!"];
const encoder = new TextEncoder();

// Point along a polyline at normalized progress t in [0, 1]
function pointOnPath(pts, t) {
  let total = 0;
  const lens = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const dx = pts[i + 1][0] - pts[i][0];
    const dy = pts[i + 1][1] - pts[i][1];
    const d = Math.hypot(dx, dy);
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

function PulsePacket({ pts, t, color = C.red, size = 7 }) {
  const [x, y] = pointOnPath(pts, t);
  return (
    <rect
      x={x - size / 2}
      y={y - size / 2}
      width={size}
      height={size}
      fill={color}
      stroke={C.ink}
      strokeWidth={1.6}
    />
  );
}

// Hand-coded, 60fps live cryptographic X-Ray blueprint running REAL SHA-256,
// Hill-26, and DES-64 traces simultaneously in pure neo-brutalist SVG.
export default function HeroArtwork({ activeId, onHover, onNavigate }) {
  const [nowMs, setNowMs] = useState(0);
  const [sampleIdx, setSampleIdx] = useState(0);

  useEffect(() => {
    let raf;
    let t0 = null;
    const tick = (now) => {
      if (t0 === null) t0 = now;
      setNowMs(Math.max(0, now - t0));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Auto-cycle live sample word every 6 seconds
  const word = SAMPLES[(sampleIdx + Math.floor(nowMs / 6000)) % SAMPLES.length];

  const sha = useMemo(() => sha256Trace(encoder.encode(word)), [word]);
  const hill = useMemo(() => hillTrace(word, HILL_PRESETS[2].matrix, "encrypt"), [word]);
  const des = useMemo(
    () => desTrace(parseBlock64(word.padEnd(8, "!"), "ascii"), parseBlock64(DES_PRESETS[1].key, "ascii"), "encrypt"),
    [word],
  );

  // Live animation clocks
  const sec = nowMs / 1000;
  const shaRoundIdx = Math.floor(sec * 5.5) % 64;
  const shaR = sha.blocks[0].rounds[shaRoundIdx];

  const hillBlockIdx = Math.floor(sec * 1.1) % Math.max(1, hill.blocks.length);
  const hillRowIdx = Math.floor(sec * 3.3) % 3;
  const hillBlk = hill.blocks[hillBlockIdx];
  const hillActiveRow = hillBlk ? hillBlk.rows[hillRowIdx] : null;
  const wheelAngle = hillActiveRow ? -(hillActiveRow.modVal * (360 / 26)) : 0;

  const desRoundIdx = Math.floor(sec * 2.6) % 16;
  const desR = des.rounds[desRoundIdx];
  const desPhase = (sec * 2.6) % 1;

  // Bus wire coordinates for animated data packets
  const busTop = [
    [98, 72],
    [130, 72],
    [130, 56],
    [405, 56],
    [405, 74],
  ];
  const busMid = [
    [98, 178],
    [142, 178],
  ];
  const busRight = [
    [98, 286],
    [130, 286],
    [130, 326],
    [704, 326],
    [704, 294],
  ];

  // Feistel live wires inside Chamber 3
  const fWireRtoF = [
    [926, 134],
    [926, 186],
    [878, 186],
  ];
  const fWireFtoXor = [
    [796, 186],
    [758, 186],
  ];
  const fWireLtoXor = [
    [744, 134],
    [744, 172],
  ];
  const fWireCrossR = [
    [926, 186],
    [744, 240],
  ];
  const fWireCrossL = [
    [744, 200],
    [926, 240],
  ];

  const dim = (id) => (activeId && activeId !== id ? 0.48 : 1);
  const chamberKey = (id) => (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onNavigate(id);
    }
  };

  return (
    <div className="hero-machine-wrap">
      <div className="hero-machine-bar">
        <div className="machine-bar-left">
          <span className="live-dot" aria-hidden="true" />
          <span className="machine-bar-title">LIVE X-RAY BENCH</span>
          <span className="machine-bar-sep">·</span>
          <span className="machine-bar-val">INPUT: &ldquo;{word}&rdquo;</span>
        </div>
        <div className="machine-bar-right">
          <button
            type="button"
            className="mini-cycle-btn"
            onClick={() => setSampleIdx((i) => (i + 1) % SAMPLES.length)}
          >
            NEXT SAMPLE ↻
          </button>
          <span className="machine-bar-hint">CLICK ANY CHAMBER TO INSPECT</span>
        </div>
      </div>

      <svg
        viewBox="0 0 1000 356"
        className="hero-machine-svg"
        role="group"
        aria-label="Live animated cryptography x-ray machine running SHA-256, Hill cipher, and DES simultaneously"
      >
        {/* Subtle blueprint drafting grid + corner registration crosshairs */}
        <defs>
          <pattern id="heroDots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="9" cy="9" r="0.9" fill="#d3c9b5" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="1000" height="356" fill={C.paper} />
        <rect x="0" y="0" width="1000" height="356" fill="url(#heroDots)" />

        {/* Corner registration marks */}
        {[
          [14, 14],
          [986, 14],
          [14, 342],
          [986, 342],
        ].map(([cx, cy], idx) => (
          <g key={idx} stroke={C.ink} strokeWidth={1.6} opacity={0.55}>
            <line x1={cx - 6} y1={cy} x2={cx + 6} y2={cy} />
            <line x1={cx} y1={cy - 6} x2={cx} y2={cy + 6} />
          </g>
        ))}

        {/* Blueprint bus lines connecting Input Rail to all 3 chambers */}
        <polyline points={busTop.map((p) => p.join(",")).join(" ")} fill="none" stroke={C.ink} strokeWidth={2.2} />
        <polyline points={busMid.map((p) => p.join(",")).join(" ")} fill="none" stroke={C.ink} strokeWidth={2.2} />
        <polyline points={busRight.map((p) => p.join(",")).join(" ")} fill="none" stroke={C.ink} strokeWidth={2.2} />

        {/* Animated packets racing along the main buses */}
        <PulsePacket pts={busMid} t={sec * 0.9} color={C.blue} size={7} />
        <PulsePacket pts={busTop} t={sec * 0.45} color={C.red} size={7} />
        <PulsePacket pts={busTop} t={sec * 0.45 + 0.5} color={C.yellow} size={7} />
        <PulsePacket pts={busRight} t={sec * 0.35} color={C.blue} size={7} />
        <PulsePacket pts={busRight} t={sec * 0.35 + 0.5} color={C.red} size={7} />

        {/* ==================== LEFT INPUT RAIL ==================== */}
        <g>
          <Block x={20} y={42} w={78} h={272} fill={C.card} shadow={5} />
          <text x={59} y={66} textAnchor="middle" className="display" fontSize={12} fill={C.red}>
            SRC
          </text>
          {word.slice(0, 6).split("").map((ch, i) => {
            const cy = 78 + i * 36;
            const code = ch.charCodeAt(0);
            const lit = Math.floor(sec * 4) % 6 === i;
            return (
              <g key={i}>
                <rect
                  x={30}
                  y={cy}
                  width={58}
                  height={30}
                  fill={lit ? C.yellow : C.blueLight}
                  stroke={C.ink}
                  strokeWidth={1.8}
                />
                <text x={45} y={cy + 20} textAnchor="middle" className="display" fontSize={15} fill={C.ink}>
                  {ch}
                </text>
                <text x={72} y={cy + 19} textAnchor="middle" className="mono" fontSize={10} fill={C.blue}>
                  {code.toString(16).toUpperCase()}
                </text>
              </g>
            );
          })}
          <text x={59} y={304} textAnchor="middle" className="mono" fontSize={9.5} fill={C.ink} opacity={0.6}>
            LIVE FEED
          </text>
        </g>

        {/* ==================== CHAMBER 01: SHA-256 ==================== */}
        <g
          className="chamber"
          role="button"
          tabIndex={0}
          aria-label="Open SHA-256 x-ray visualizer"
          opacity={dim("sha256")}
          onMouseEnter={() => onHover("sha256")}
          onMouseLeave={() => onHover(null)}
          onFocus={() => onHover("sha256")}
          onBlur={() => onHover(null)}
          onClick={() => onNavigate("sha256")}
          onKeyDown={chamberKey("sha256")}
        >
          <Block
            x={142}
            y={74}
            w={248}
            h={226}
            fill={C.card}
            stroke={activeId === "sha256" ? C.blue : C.ink}
            sw={activeId === "sha256" ? 3.5 : 2.5}
            shadow={6}
          />
          {/* Chamber header bar */}
          <rect x={142} y={74} width={248} height={30} fill={C.yellow} stroke={C.ink} strokeWidth={2.5} />
          <text x={152} y={94} className="display" fontSize={14} fill={C.ink}>
            01 · SHA-256
          </text>
          <text x={380} y={94} textAnchor="end" className="mono" fontSize={12} fill={C.red}>
            R{String(shaRoundIdx + 1).padStart(2, "0")}/64
          </text>

          {/* Live 8x4 padded bit matrix */}
          <text x={154} y={120} className="mono" fontSize={10} fill={C.ink} opacity={0.65}>
            512-BIT BLOCK X-RAY
          </text>
          {Array.from({ length: 64 }, (_, idx) => {
            const col = idx % 16;
            const row = Math.floor(idx / 16);
            const byteIdx = (idx + shaRoundIdx) % 64;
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

          {/* Live 8 working registers a..h */}
          <text x={154} y={194} className="mono" fontSize={10} fill={C.ink} opacity={0.65}>
            REGISTERS a..h · Σ0/Σ1/Ch/Maj
          </text>
          {["a", "b", "c", "d", "e", "f", "g", "h"].map((reg, i) => {
            const rx = 154 + i * 28.2;
            const val = toHex32(shaR.after[i]).slice(0, 2);
            const fill = i === 0 ? C.yellow : i === 4 ? C.red : C.card;
            return (
              <g key={reg}>
                <Block x={rx} y={200} w={24} h={42} fill={fill} sw={1.6} shadow={2} />
                <text
                  x={rx + 12}
                  y={216}
                  textAnchor="middle"
                  className="display"
                  fontSize={11}
                  fill={i === 4 ? "#fff" : C.ink}
                >
                  {reg}
                </text>
                <text
                  x={rx + 12}
                  y={233}
                  textAnchor="middle"
                  className="mono"
                  fontSize={9.5}
                  fill={i === 4 ? C.yellow : C.ink}
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* 64-round mini progress bar + digest preview */}
          <rect x={154} y={254} width={224} height={8} fill={C.grey} stroke={C.ink} strokeWidth={1.2} />
          <rect x={154} y={254} width={(224 * (shaRoundIdx + 1)) / 64} height={8} fill={C.red} />

          <rect x={154} y={270} width={224} height={22} fill={C.ink} />
          <text x={162} y={285} className="mono" fontSize={11} fill={C.yellow}>
            {sha.hash.slice(0, 22)}…
          </text>
        </g>

        {/* Connector 1 -> 2 */}
        <line x1={394} y1={186} x2={410} y2={186} stroke={C.ink} strokeWidth={2.5} />

        {/* ==================== CHAMBER 02: HILL-26 ==================== */}
        <g
          className="chamber"
          role="button"
          tabIndex={0}
          aria-label="Open Hill cipher x-ray visualizer"
          opacity={dim("hill")}
          onMouseEnter={() => onHover("hill")}
          onMouseLeave={() => onHover(null)}
          onFocus={() => onHover("hill")}
          onBlur={() => onHover(null)}
          onClick={() => onNavigate("hill")}
          onKeyDown={chamberKey("hill")}
        >
          <Block
            x={410}
            y={74}
            w={264}
            h={226}
            fill={C.card}
            stroke={activeId === "hill" ? C.red : C.ink}
            sw={activeId === "hill" ? 3.5 : 2.5}
            shadow={6}
          />
          <rect x={410} y={74} width={264} height={30} fill={C.red} stroke={C.ink} strokeWidth={2.5} />
          <text x={420} y={94} className="display" fontSize={14} fill="#fff">
            02 · HILL-26
          </text>
          <text x={664} y={94} textAnchor="end" className="mono" fontSize={12} fill={C.yellow}>
            det={hill.detMod26} ✓
          </text>

          {/* 3x3 Live Key Matrix K with active row sweep */}
          <text x={424} y={120} className="mono" fontSize={10} fill={C.ink} opacity={0.65}>
            3×3 KEY MATRIX K
          </text>
          <path d="M 426 128 L 420 128 L 420 222 L 426 222" fill="none" stroke={C.ink} strokeWidth={2.2} />
          <path d="M 520 128 L 526 128 L 526 222 L 520 222" fill="none" stroke={C.ink} strokeWidth={2.2} />
          {hill.keyMatrix.map((row, r) =>
            row.map((val, c) => {
              const cx = 427 + c * 31;
              const cy = 130 + r * 31;
              const isActive = r === hillRowIdx;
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
                  <text
                    x={cx + 13.5}
                    y={cy + 18}
                    textAnchor="middle"
                    className="mono"
                    fontSize={12}
                    fill={isActive ? "#fff" : C.ink}
                  >
                    {val}
                  </text>
                </g>
              );
            }),
          )}

          {/* Rotating 26-tooth MOD-26 Cipher Wheel */}
          <g transform="translate(604 182)">
            {/* Fixed pointer triangle at top */}
            <polygon points="0,-58 -6,-68 6,-68" fill={C.red} stroke={C.ink} strokeWidth={1.5} />
            {/* Outer gear ring */}
            <g transform={`rotate(${wheelAngle})`}>
              <circle cx={0} cy={0} r={54} fill={C.yellow} stroke={C.ink} strokeWidth={2.4} />
              <circle cx={0} cy={0} r={34} fill={C.card} stroke={C.ink} strokeWidth={2} />
              {Array.from(ALPHABET, (ch, idx) => {
                const a = (idx / 26) * Math.PI * 2 - Math.PI / 2;
                const tx = Math.cos(a) * 44;
                const ty = Math.sin(a) * 44;
                const active = hillActiveRow && idx === hillActiveRow.modVal;
                return (
                  <text
                    key={ch}
                    x={tx}
                    y={ty + 3}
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
            {/* Center hub readout */}
            <circle cx={0} cy={0} r={24} fill={C.ink} />
            <text x={0} y={-2} textAnchor="middle" className="display" fontSize={18} fill={C.yellow}>
              {hillActiveRow ? hillActiveRow.outChar : "A"}
            </text>
            <text x={0} y={13} textAnchor="middle" className="mono" fontSize={9.5} fill={C.card}>
              ={hillActiveRow ? hillActiveRow.modVal : 0}
            </text>
          </g>

          {/* Dot product formula + cipher strip */}
          <text x={422} y={248} className="mono" fontSize={11} fill={C.blue}>
            {hillActiveRow
              ? `row${hillRowIdx + 1}·P = ${hillActiveRow.rawSum} ≡ ${hillActiveRow.modVal} (${hillActiveRow.outChar})`
              : "K · P mod 26"}
          </text>
          <rect x={422} y={264} width={240} height={26} fill={C.ink} />
          <text x={432} y={281} className="mono" fontSize={12} fill={C.yellow}>
            {hill.paddedText} → {hill.output}
          </text>
        </g>

        {/* Connector 2 -> 3 */}
        <line x1={678} y1={186} x2={694} y2={186} stroke={C.ink} strokeWidth={2.5} />

        {/* ==================== CHAMBER 03: DES-64 ==================== */}
        <g
          className="chamber"
          role="button"
          tabIndex={0}
          aria-label="Open DES 64-bit x-ray visualizer"
          opacity={dim("des")}
          onMouseEnter={() => onHover("des")}
          onMouseLeave={() => onHover(null)}
          onFocus={() => onHover("des")}
          onBlur={() => onHover(null)}
          onClick={() => onNavigate("des")}
          onKeyDown={chamberKey("des")}
        >
          <Block
            x={694}
            y={74}
            w={286}
            h={226}
            fill={C.card}
            stroke={activeId === "des" ? C.blue : C.ink}
            sw={activeId === "des" ? 3.5 : 2.5}
            shadow={6}
          />
          <rect x={694} y={74} width={286} height={30} fill={C.blue} stroke={C.ink} strokeWidth={2.5} />
          <text x={704} y={94} className="display" fontSize={14} fill="#fff">
            03 · DES-64
          </text>
          <text x={970} y={94} textAnchor="end" className="mono" fontSize={12} fill={C.yellow}>
            FEISTEL {String(desRoundIdx + 1).padStart(2, "0")}/16
          </text>

          {/* Top L / R registers */}
          <Block x={706} y={112} w={76} h={24} fill={C.blueLight} stroke={C.blue} sw={1.6} shadow={2} />
          <text x={744} y={128} textAnchor="middle" className="mono" fontSize={10.5} fill={C.ink}>
            L:{desR.L_inHex.slice(0, 6)}
          </text>

          <Block x={888} y={112} w={76} h={24} fill="#ffd6cc" stroke={C.red} sw={1.6} shadow={2} />
          <text x={926} y={128} textAnchor="middle" className="mono" fontSize={10.5} fill={C.ink}>
            R:{desR.R_inHex.slice(0, 6)}
          </text>

          {/* Feistel circuit wires */}
          <polyline points={fWireRtoF.map((p) => p.join(",")).join(" ")} fill="none" stroke={C.red} strokeWidth={2} />
          <polyline points={fWireFtoXor.map((p) => p.join(",")).join(" ")} fill="none" stroke={C.red} strokeWidth={2} />
          <polyline points={fWireLtoXor.map((p) => p.join(",")).join(" ")} fill="none" stroke={C.blue} strokeWidth={2} />
          <line x1={926} y1={186} x2={744} y2={240} stroke={C.ink} strokeWidth={1.8} strokeDasharray="4 3" />
          <line x1={744} y1={200} x2={926} y2={240} stroke={C.ink} strokeWidth={2} />

          {/* Animated Feistel signal pulses */}
          <PulsePacket pts={fWireRtoF} t={desPhase * 2} color={C.red} size={6} />
          <PulsePacket pts={fWireFtoXor} t={desPhase * 2 + 0.3} color={C.yellow} size={6} />
          <PulsePacket pts={fWireCrossR} t={desPhase} color={C.blue} size={6} />
          <PulsePacket pts={fWireCrossL} t={desPhase} color={C.yellow} size={6} />

          {/* XOR node */}
          <circle cx={744} cy={186} r={13} fill={C.yellow} stroke={C.ink} strokeWidth={2} />
          <text x={744} y={191} textAnchor="middle" className="display" fontSize={17} fill={C.ink}>
            ⊕
          </text>

          {/* F-Function Box with 8 live micro S-boxes inside */}
          <Block x={796} y={158} w={82} h={54} fill={C.card} stroke={C.red} sw={2} shadow={3} />
          <text x={837} y={173} textAnchor="middle" className="mono" fontSize={10} fill={C.red}>
            F(R, K{desR.keyNum})
          </text>
          {desR.sboxLookups.map((sb, i) => {
            const sx = 801 + (i % 4) * 18.5;
            const sy = 178 + Math.floor(i / 4) * 15;
            const lit = (desRoundIdx + i) % 3 === 0;
            return (
              <rect
                key={sb.box}
                x={sx}
                y={sy}
                width={15}
                height={12}
                fill={lit ? C.yellow : C.blueLight}
                stroke={C.ink}
                strokeWidth={1}
              />
            );
          })}

          {/* Bottom L_out / R_out */}
          <Block x={706} y={238} w={76} h={24} fill={C.blueLight} stroke={C.blue} sw={1.6} shadow={2} />
          <text x={744} y={254} textAnchor="middle" className="mono" fontSize={10.5} fill={C.ink}>
            {desR.L_outHex.slice(0, 8)}
          </text>

          <Block x={888} y={238} w={76} h={24} fill={C.yellow} sw={1.6} shadow={2} />
          <text x={926} y={254} textAnchor="middle" className="mono" fontSize={10.5} fill={C.ink}>
            {desR.R_outHex.slice(0, 8)}
          </text>

          {/* Final 64-bit output ticker */}
          <rect x={706} y={270} width={258} height={22} fill={C.ink} />
          <text x={714} y={285} className="mono" fontSize={11} fill={C.yellow}>
            FP → 0x{des.outputHex}
          </text>
        </g>

        {/* Bottom schematic ruler ticks */}
        <g opacity={0.5}>
          {Array.from({ length: 21 }, (_, i) => (
            <g key={i}>
              <line x1={142 + i * 42} y1={336} x2={142 + i * 42} y2={344} stroke={C.ink} strokeWidth={1.3} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
