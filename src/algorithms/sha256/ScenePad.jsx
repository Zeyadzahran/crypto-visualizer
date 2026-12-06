import { C, seg, easeOut } from "../../scenes/util";

const CELL = 16;
const STEP = 19;
const X0 = 120;
const Y0 = 150;

// When each part of the block starts filling in (as scene progress)
const T = { msg: [0, 0.35], one: [0.35, 0.45], zero: [0.45, 0.72], len: [0.72, 0.95] };

// Scene 2: the bits pour into a 512-bit block, then the 1, the zeros and the length.
export default function ScenePad({ trace, p }) {
  const L = trace.bitLength;
  const zeros = trace.zeroBits;
  const padded = trace.padded;

  const cells = [];
  for (let pos = 0; pos < 512; pos++) {
    const bit = (padded[pos >> 3] >> (7 - (pos & 7))) & 1;
    let kind, shownAt;
    if (pos < L) {
      kind = "msg";
      shownAt = T.msg[0] + (pos / L) * (T.msg[1] - T.msg[0]);
    } else if (pos === L) {
      kind = "one";
      shownAt = T.one[0];
    } else if (pos < 448) {
      kind = "zero";
      shownAt = T.zero[0] + ((pos - L - 1) / zeros) * (T.zero[1] - T.zero[0]);
    } else {
      kind = "len";
      shownAt = T.len[0] + ((pos - 448) / 64) * (T.len[1] - T.len[0]);
    }

    const x = X0 + (pos % 32) * STEP;
    const y = Y0 + Math.floor(pos / 32) * STEP;
    const on = p >= shownAt;
    let fill = "none";
    if (on) {
      if (kind === "msg") fill = bit ? C.blue : C.blueLight;
      if (kind === "one") fill = C.red;
      if (kind === "zero") fill = C.grey;
      if (kind === "len") fill = bit ? C.yellowDark : C.yellowLight;
    }
    // the single "1" bit pops in big
    const pop = kind === "one" && on ? 1 + 1.4 * (1 - easeOut(seg(p, T.one[0], T.one[1]))) : 1;
    const size = CELL * pop;
    cells.push(
      <rect
        key={pos}
        x={x + (CELL - size) / 2}
        y={y + (CELL - size) / 2}
        width={size}
        height={size}
        fill={fill}
        stroke={on ? C.ink : C.faint}
        strokeWidth={on ? (kind === "one" ? 2 : 0.8) : 1}
      />,
    );
  }

  const legend = [
    { at: T.msg[0], fill: C.blue, text: `${L} message` },
    { at: T.one[0], fill: C.red, text: "1" },
    { at: T.zero[0], fill: C.grey, text: `${zeros} zeros` },
    { at: T.len[0], fill: C.yellowDark, text: `64 length (=${L})` },
  ];

  return (
    <g>
      {/* block outline with a hard shadow */}
      <rect x={X0 - 10 + 7} y={Y0 - 10 + 7} width={32 * STEP + 17} height={16 * STEP + 17} fill={C.ink} />
      <rect x={X0 - 10} y={Y0 - 10} width={32 * STEP + 17} height={16 * STEP + 17} fill={C.card} stroke={C.ink} strokeWidth={2.5} />
      {cells}

      {legend.map((l, i) => {
        const a = easeOut(seg(p, l.at, l.at + 0.06));
        return (
          <g key={i} opacity={a} transform={`translate(${(1 - a) * 20} 0)`}>
            <rect x={760} y={176 + i * 52} width={22} height={22} fill={l.fill} stroke={C.ink} strokeWidth={2} />
            <text x={796} y={194 + i * 52} className="mono" fontSize={19} fill={C.ink}>
              {l.text}
            </text>
          </g>
        );
      })}
      <g opacity={easeOut(seg(p, 0.95, 1))}>
        <line x1={760} x2={950} y1={392} y2={392} stroke={C.ink} strokeWidth={2.5} />
        <text x={760} y={428} className="display" fontSize={30} fill={C.ink}>
          = 512 bits
        </text>
      </g>
    </g>
  );
}
