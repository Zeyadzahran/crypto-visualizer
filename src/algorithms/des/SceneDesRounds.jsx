import { Block } from "../../components/Block";
import { C, seg, lerp, clamp, easeOut, easeInOut } from "../../scenes/util";
import { desRoundStart, desRoundDuration } from "./pacing";

const RW = 228;
const RH = 76;
const LX = 90;
const RX = 682;
const TOP_Y = 148;
const BOT_Y = 344;
const MID_Y = 248;

// Scene 4: 16 Feistel rounds. Each round computes F(R, K_i), XORs with L,
// and criss-crosses: L_{i} = R_{i-1}, R_{i} = L_{i-1} ⊕ F(R_{i-1}, K_i).
export default function SceneDesRounds({ trace, local }) {
  let r = 0;
  while (r < 15 && local >= desRoundStart(r + 1)) r++;
  const u = clamp((local - desRoundStart(r)) / desRoundDuration(r));
  const R = trace.rounds[r];

  const compute = easeOut(seg(u, 0, 0.36));
  const cross = easeInOut(seg(u, 0.38, 0.76));
  const land = easeOut(seg(u, 0.74, 1));

  // Center coordinates for Feistel wires
  const lCenter = LX + RW / 2;
  const rCenter = RX + RW / 2;
  const fX = 414;
  const fW = 200;
  const fH = 68;
  const xorX = lCenter;
  const xorY = MID_Y + fH / 2;

  return (
    <g>
      {/* Big round counter (matches SHA-256 rounds) */}
      <text x={960} y={114} textAnchor="end" className="display" fontSize={82} fill={C.ink}>
        {r + 1}
        <tspan fontSize={30} fill={C.ink} opacity={0.4}>
          /16
        </tspan>
      </text>

      {/* Static Feistel guide wires */}
      {/* R -> F */}
      <path
        d={`M ${rCenter} ${TOP_Y + RH} L ${rCenter} ${xorY} L ${fX + fW} ${xorY}`}
        fill="none"
        stroke={C.red}
        strokeWidth={3}
        opacity={0.25 + compute * 0.75}
      />
      {/* F -> XOR */}
      <line
        x1={fX}
        y1={xorY}
        x2={xorX + 22}
        y2={xorY}
        stroke={C.red}
        strokeWidth={3}
        opacity={0.2 + compute * 0.8}
      />
      {/* L -> XOR */}
      <line
        x1={lCenter}
        y1={TOP_Y + RH}
        x2={xorX}
        y2={xorY - 22}
        stroke={C.blue}
        strokeWidth={3}
        opacity={0.25 + compute * 0.75}
      />

      {/* Dashed target slots for L_out and R_out */}
      <rect x={LX} y={BOT_Y} width={RW} height={RH} fill="none" stroke={C.faint} strokeDasharray="5 4" strokeWidth={2} />
      <rect x={RX} y={BOT_Y} width={RW} height={RH} fill="none" stroke={C.faint} strokeDasharray="5 4" strokeWidth={2} />

      <text x={LX + RW / 2} y={TOP_Y - 12} textAnchor="middle" className="display" fontSize={18} fill={C.blue}>
        L{r}
      </text>
      <text x={RX + RW / 2} y={TOP_Y - 12} textAnchor="middle" className="display" fontSize={18} fill={C.red}>
        R{r}
      </text>
      <text x={LX + RW / 2} y={BOT_Y + RH + 28} textAnchor="middle" className="display" fontSize={18} fill={C.ink}>
        L{r + 1} = R{r}
      </text>
      <text x={RX + RW / 2} y={BOT_Y + RH + 28} textAnchor="middle" className="display" fontSize={18} fill={C.ink}>
        R{r + 1} = L{r} ⊕ F
      </text>

      {/* Top registers L_in and R_in */}
      <g opacity={1 - cross * 0.55}>
        <Block x={LX} y={TOP_Y} w={RW} h={RH} fill={C.blueLight} stroke={C.blue} shadow={4} />
        <text x={LX + RW / 2} y={TOP_Y + 46} textAnchor="middle" className="mono" fontSize={22} fill={C.ink}>
          {R.L_inHex}
        </text>
      </g>
      <g opacity={1 - cross * 0.55}>
        <Block x={RX} y={TOP_Y} w={RW} h={RH} fill="#ffd6cc" stroke={C.red} shadow={4} />
        <text x={RX + RW / 2} y={TOP_Y + 46} textAnchor="middle" className="mono" fontSize={22} fill={C.ink}>
          {R.R_inHex}
        </text>
      </g>

      {/* F(R, K) box in the middle */}
      <g opacity={0.35 + compute * 0.65}>
        <Block x={fX} y={MID_Y} w={fW} h={fH} fill={C.card} stroke={C.red} shadow={4} />
        <text x={fX + 12} y={MID_Y + 23} className="mono" fontSize={13} fill={C.red}>
          F(R{r}, K{R.keyNum})
        </text>
        <text x={fX + 12} y={MID_Y + 52} className="mono" fontSize={21} fill={C.ink}>
          {R.pOutHex}
        </text>
      </g>

      {/* XOR node */}
      <g opacity={0.35 + compute * 0.65}>
        <circle cx={xorX} cy={xorY} r={22} fill={C.yellow} stroke={C.ink} strokeWidth={2.5} />
        <text x={xorX} y={xorY + 9} textAnchor="middle" className="display" fontSize={28} fill={C.ink}>
          ⊕
        </text>
      </g>

      {/* Moving Feistel register 1: R_in glides diagonally to L_out */}
      {cross > 0 && (
        <g>
          <Block
            x={lerp(RX, LX, cross)}
            y={lerp(TOP_Y, BOT_Y, cross)}
            w={RW}
            h={RH}
            fill={land > 0.5 ? C.blueLight : "#ffd6cc"}
            shadow={5}
          />
          <text
            x={lerp(RX, LX, cross) + RW / 2}
            y={lerp(TOP_Y, BOT_Y, cross) + 46}
            textAnchor="middle"
            className="mono"
            fontSize={22}
            fill={C.ink}
          >
            {R.L_outHex}
          </text>
        </g>
      )}

      {/* Moving Feistel register 2: L_in ⊕ F glides diagonally from XOR to R_out */}
      {cross > 0 && (
        <g opacity={Math.min(1, cross * 1.4)}>
          <Block
            x={lerp(LX, RX, cross)}
            y={lerp(MID_Y, BOT_Y, cross)}
            w={RW}
            h={RH}
            fill={C.yellow}
            shadow={5}
          />
          <text
            x={lerp(LX, RX, cross) + RW / 2}
            y={lerp(MID_Y, BOT_Y, cross) + 46}
            textAnchor="middle"
            className="mono"
            fontSize={22}
            fill={C.ink}
          >
            {R.R_outHex}
          </text>
        </g>
      )}

      {/* 16 progress ticks at bottom */}
      {Array.from({ length: 16 }, (_, i) => (
        <rect
          key={i}
          x={40 + i * 58}
          y={484}
          width={48}
          height={16}
          fill={i < r ? C.ink : i === r ? C.red : C.grey}
        />
      ))}
      <text x={40} y={536} className="mono" fontSize={16} fill={C.ink}>
        K{R.keyNum} = {R.subkeyHex}
        <tspan dx={32} fill={C.red}>
          F = {R.pOutHex}
        </tspan>
        {trace.mode === "decrypt" && (
          <tspan dx={24} fill={C.blue} fontSize={14}>
            (decrypt: keys K16 → K1)
          </tspan>
        )}
      </text>
    </g>
  );
}
