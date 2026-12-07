import { useMemo } from "react";
import { sha256Trace, toHex32 } from "./sha256";
import { Block } from "../../components/Block";
import { C } from "../../scenes/util";
import { sampleWord, useLiveSeconds } from "../../components/previews/live";
import { PreviewSvg } from "../../components/previews/parts";

const encoder = new TextEncoder();

// SHA-256: padded block bits, working registers a..h, round progress, digest.
export default function ShaPreview() {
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
