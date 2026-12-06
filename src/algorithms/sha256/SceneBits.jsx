import { toBin8 } from "./sha256";
import { Block } from "../../components/Block";
import { C, seg, lerp, easeOut } from "../../scenes/util";

// For each byte: which character it belongs to, and its place in that character.
// Letters outside English (e.g. Arabic "م") take 2–4 bytes in UTF-8.
function byteOwners(bytes) {
  const owners = [];
  for (let i = 0; i < bytes.length; ) {
    const b = bytes[i];
    const len = b < 0x80 ? 1 : b >= 0xf0 ? 4 : b >= 0xe0 ? 3 : 2;
    const ch = new TextDecoder().decode(new Uint8Array(bytes.slice(i, i + len)));
    for (let k = 0; k < len && i + k < bytes.length; k++) owners.push({ ch, k, len });
    i += len;
  }
  return owners;
}

// Scene 1: each byte of the message flips into its 8 bits.
export default function SceneBits({ trace, p }) {
  const bytes = trace.bytes;
  const n = bytes.length;
  const owners = byteOwners([...bytes]);
  const multi = owners.find((o) => o.len > 1);

  if (n === 0) {
    return (
      <text x={500} y={320} textAnchor="middle" className="mono" fontSize={26} fill={C.ink}>
        empty → 0 bits
      </text>
    );
  }

  const cols = Math.min(n, 11);
  const rows = Math.ceil(n / cols);
  const gap = 12;
  const tileW = Math.min(150, (920 - (cols - 1) * gap) / cols);
  const tileH = rows === 1 ? 130 : Math.min(84, (420 - (rows - 1) * gap) / rows);
  const totalW = cols * tileW + (cols - 1) * gap;
  const totalH = rows * tileH + (rows - 1) * gap;
  const x0 = (1000 - totalW) / 2;
  const y0 = 130 + (440 - totalH) / 2;
  const bitSize = Math.min(20, tileW / 6);

  return (
    <g>
      {multi && (
        <text x={500} y={118} textAnchor="middle" className="mono" fontSize={16} fill={C.ink} opacity={0.7}>
          one letter can be several bytes: “{multi.ch}” is {multi.len} bytes in UTF-8, so it gives {multi.len * 8} bits
        </text>
      )}
      {Array.from(bytes, (b, i) => {
        const x = x0 + (i % cols) * (tileW + gap);
        const y = y0 + Math.floor(i / cols) * (tileH + gap);
        const appear = easeOut(seg(p, (i / n) * 0.15, (i / n) * 0.15 + 0.1));
        const start = 0.2 + (i / n) * 0.45;
        const flip = easeOut(seg(p, start, start + 0.25));
        const o = owners[i];
        const ch = o.len === 1 && (b < 32 || b >= 127) ? "·" : o.ch;
        return (
          <g key={i} opacity={appear} transform={`translate(0 ${(1 - appear) * 16})`}>
            <Block x={x} y={y} w={tileW} h={tileH} fill={flip > 0.5 ? C.blueLight : C.card} />
            <text
              x={x + tileW / 2}
              y={lerp(y + tileH * 0.62, y + tileH * 0.38, flip)}
              textAnchor="middle"
              className="display"
              fontSize={lerp(tileH * 0.45, tileH * 0.26, flip)}
              fill={C.ink}
            >
              {ch}
            </text>
            <text
              x={x + tileW / 2}
              y={y + tileH * 0.78}
              textAnchor="middle"
              className="mono"
              fontSize={bitSize}
              fill={C.blue}
              opacity={flip}
            >
              {toBin8(b)}
            </text>
            {o.len > 1 && (
              <text x={x + tileW - 6} y={y + 16} textAnchor="end" className="mono" fontSize={12} fill={C.ink} opacity={0.7}>
                byte {o.k + 1}/{o.len}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
