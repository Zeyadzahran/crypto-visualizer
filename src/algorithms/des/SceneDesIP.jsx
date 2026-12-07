import { IP, bitsToHex } from "./des";
import { Block } from "../../components/Block";
import { C, seg, lerp, easeOut } from "../../scenes/util";

const CELL = 28;
const STEP = 33;
const LEFT_X = 72;
const RIGHT_X = 656;
const GRID_Y = 178;

// Scene 1: 64-bit plaintext block undergoes Initial Permutation (IP),
// then splits cleanly into L0 (top 32 bits) and R0 (bottom 32 bits).
export default function SceneDesIP({ trace, p }) {
  const { inputBits, ipBits, L0, R0 } = trace;
  const showInput = easeOut(seg(p, 0, 0.22));
  const permProgress = seg(p, 0.24, 0.78);
  const split = easeOut(seg(p, 0.8, 0.96));

  const filledCount = Math.floor(permProgress * 64);
  const activePos = permProgress > 0 && permProgress < 1 ? Math.min(63, filledCount) : -1;
  const activeSrc = activePos >= 0 ? IP[activePos] - 1 : -1;

  const cellPos = (baseX, idx, yOff = 0) => ({
    x: baseX + (idx % 8) * STEP,
    y: GRID_Y + Math.floor(idx / 8) * STEP + yOff,
  });

  const gridW = 8 * STEP + 14;
  const gridH = 8 * STEP + 14;

  return (
    <g>
      <text x={40} y={114} className="mono" fontSize={16} fill={C.ink} opacity={0.6}>
        64-bit block → Initial Permutation table (IP) → split into L0 (32) + R0 (32)
      </text>

      {/* Left grid: Input 64 bits */}
      <g opacity={showInput}>
        <text x={LEFT_X} y={GRID_Y - 22} className="display" fontSize={18} fill={C.ink}>
          INPUT
        </text>
        <text x={LEFT_X + gridW - 14} y={GRID_Y - 22} textAnchor="end" className="mono" fontSize={13} fill={C.blue}>
          {trace.inputHex}
        </text>
        <rect x={LEFT_X - 10 + 6} y={GRID_Y - 10 + 6} width={gridW} height={gridH} fill={C.ink} />
        <rect x={LEFT_X - 10} y={GRID_Y - 10} width={gridW} height={gridH} fill={C.card} stroke={C.ink} strokeWidth={2.5} />

        {inputBits.map((bit, i) => {
          const pos = cellPos(LEFT_X, i);
          const isSrc = i === activeSrc;
          return (
            <g key={i}>
              <rect
                x={pos.x}
                y={pos.y}
                width={CELL}
                height={CELL}
                fill={isSrc ? C.yellow : bit ? C.blue : C.blueLight}
                stroke={isSrc ? C.red : C.ink}
                strokeWidth={isSrc ? 2.5 : 1}
              />
              <text
                x={pos.x + CELL / 2}
                y={pos.y + 19}
                textAnchor="middle"
                className="mono"
                fontSize={13}
                fill={isSrc ? C.ink : bit ? "#fff" : C.ink}
              >
                {bit}
              </text>
            </g>
          );
        })}
      </g>

      {/* Center: IP box + live permutation wire */}
      <g opacity={easeOut(seg(p, 0.16, 0.28))}>
        <Block x={420} y={248} w={156} h={112} fill={C.yellow} shadow={6} />
        <text x={498} y={292} textAnchor="middle" className="display" fontSize={34} fill={C.ink}>
          IP
        </text>
        <text x={498} y={322} textAnchor="middle" className="mono" fontSize={13} fill={C.ink}>
          64 → 64 bits
        </text>
        <text x={498} y={344} textAnchor="middle" className="mono" fontSize={12} fill={C.red}>
          {activePos >= 0
            ? `bit ${IP[activePos]} → pos ${activePos + 1}`
            : permProgress >= 1
              ? "permuted ✓"
              : "ready"}
        </text>
      </g>

      {/* Active connector wire from source bit to destination bit */}
      {activePos >= 0 && (() => {
        const s = cellPos(LEFT_X, activeSrc);
        const d = cellPos(RIGHT_X, activePos);
        const sx = s.x + CELL;
        const sy = s.y + CELL / 2;
        const dx = d.x;
        const dy = d.y + CELL / 2;
        return (
          <path
            d={`M ${sx} ${sy} C ${sx + 90} ${sy}, ${dx - 90} ${dy}, ${dx} ${dy}`}
            fill="none"
            stroke={C.red}
            strokeWidth={3}
            strokeDasharray="6 4"
          />
        );
      })()}

      {/* Right grid: Permuted 64 bits, splitting into L0 and R0 */}
      <g opacity={easeOut(seg(p, 0.2, 0.3))}>
        <text x={RIGHT_X} y={GRID_Y - 22 - split * 14} className="display" fontSize={18} fill={C.ink}>
          {split > 0.3 ? "L0 / R0 SPLIT" : "AFTER IP"}
        </text>

        {/* Top half frame (L0) & Bottom half frame (R0) seamlessly meet at split=0 and separate smoothly */}
        <rect
          x={RIGHT_X - 10 + 5}
          y={GRID_Y - 10 - split * 14 + 5}
          width={gridW}
          height={4 * STEP + 7}
          fill={C.ink}
        />
        <rect
          x={RIGHT_X - 10 + 5}
          y={GRID_Y + 4 * STEP - 3 + split * 18 + 5}
          width={gridW}
          height={4 * STEP + 7}
          fill={C.ink}
        />
        <rect
          x={RIGHT_X - 10}
          y={GRID_Y - 10 - split * 14}
          width={gridW}
          height={4 * STEP + 7}
          fill={C.card}
          stroke={split > 0.2 ? C.blue : C.ink}
          strokeWidth={2.5}
        />
        <rect
          x={RIGHT_X - 10}
          y={GRID_Y + 4 * STEP - 3 + split * 18}
          width={gridW}
          height={4 * STEP + 7}
          fill={C.card}
          stroke={split > 0.2 ? C.red : C.ink}
          strokeWidth={2.5}
        />

        {ipBits.map((bit, i) => {
          const isTop = i < 32;
          const yOff = isTop ? -split * 14 : split * 18;
          const pos = cellPos(RIGHT_X, i, yOff);
          const shown = i < filledCount || permProgress >= 1;
          const isNow = i === activePos;

          let fill = "none";
          if (shown) {
            if (isNow) fill = C.yellow;
            else if (isTop) fill = bit ? C.blue : C.blueLight;
            else fill = bit ? C.red : "#ffd6cc";
          }

          return (
            <g key={i}>
              <rect
                x={pos.x}
                y={pos.y}
                width={CELL}
                height={CELL}
                fill={fill}
                stroke={shown ? C.ink : C.faint}
                strokeWidth={isNow ? 2.5 : 1}
              />
              {shown && (
                <text
                  x={pos.x + CELL / 2}
                  y={pos.y + 19}
                  textAnchor="middle"
                  className="mono"
                  fontSize={13}
                  fill={isNow ? C.ink : bit ? "#fff" : C.ink}
                >
                  {bit}
                </text>
              )}
            </g>
          );
        })}

        {/* L0 and R0 hex callouts at the bottom */}
        {split > 0.1 && (
          <g opacity={split}>
            <Block x={LEFT_X - 10} y={488} w={406} h={62} fill={C.blueLight} stroke={C.blue} shadow={4} />
            <text x={LEFT_X + 8} y={514} className="display" fontSize={18} fill={C.blue}>
              L0 (32 bits)
            </text>
            <text x={LEFT_X + 8} y={538} className="mono" fontSize={18} fill={C.ink}>
              0x{bitsToHex(L0)}
            </text>

            <Block x={520} y={488} w={406} h={62} fill="#ffd6cc" stroke={C.red} shadow={4} />
            <text x={538} y={514} className="display" fontSize={18} fill={C.red}>
              R0 (32 bits)
            </text>
            <text x={538} y={538} className="mono" fontSize={18} fill={C.ink}>
              0x{bitsToHex(R0)}
            </text>
          </g>
        )}
      </g>

      {/* Subtle footer hint */}
      {split <= 0.1 && (
        <text
          x={lerp(498, 498, 0)}
          y={524}
          textAnchor="middle"
          className="mono"
          fontSize={15}
          fill={C.ink}
          opacity={0.55}
        >
          IP rearranges all 64 bits before Round 1 begins
        </text>
      )}
    </g>
  );
}
