import { Block } from "../../components/Block";
import { C, seg, lerp, easeOut, easeInOut } from "../../scenes/util";

// Scene 5: Glue the transformed output letters together into the final cipher/plaintext.
export default function SceneHillResult({ trace, p }) {
  if (!trace.canRun || trace.chars.length === 0) {
    return (
      <text x={500} y={320} textAnchor="middle" className="mono" fontSize={24} fill={C.ink}>
        {trace.canRun ? "empty message" : "non-invertible key matrix"}
      </text>
    );
  }

  const inChars = trace.chars;
  const outChars = trace.output.split("");
  const total = outChars.length;

  const gap = 14;
  const bw = Math.min(92, (860 - (total - 1) * gap) / total);
  const bh = 68;
  const spreadW = total * bw + (total - 1) * gap;
  const gluedW = total * bw;
  const x0Spread = (1000 - spreadW) / 2;
  const x0Glued = (1000 - gluedW) / 2;

  const top = easeOut(seg(p, 0, 0.18));
  const mid = easeOut(seg(p, 0.14, 0.3));
  const fade = seg(p, 0.56, 0.7);
  const glue = easeInOut(seg(p, 0.58, 0.88));
  const doneA = easeOut(seg(p, 0.88, 1));

  const isDec = trace.mode === "decrypt";

  const step = 0.16 / Math.max(1, total - 1);

  return (
    <g>
      <text x={40} y={114} className="mono" fontSize={16} fill={C.ink} opacity={0.65 * (1 - fade)}>
        {isDec ? "P = K⁻¹ · C mod 26" : "C = K · P mod 26"}
      </text>

      {outChars.map((outCh, i) => {
        const sx = x0Spread + i * (bw + gap);
        const gx = x0Glued + i * bw;
        const res = easeOut(seg(p, 0.28 + i * step, 0.4 + i * step));

        return (
          <g key={i}>
            {/* Original input letter */}
            <g opacity={top * (1 - fade)}>
              <Block x={sx} y={146} w={bw} h={bh} fill={C.grey} shadow={4} />
              <text
                x={sx + bw / 2}
                y={191}
                textAnchor="middle"
                className="display"
                fontSize={Math.min(34, bw * 0.48)}
                fill={C.ink}
              >
                {inChars[i].ch}
              </text>
            </g>

            {/* Arrow down */}
            <g opacity={mid * (1 - fade)}>
              <text
                x={sx + bw / 2}
                y={260}
                textAnchor="middle"
                className="display"
                fontSize={24}
                fill={C.red}
              >
                ↓
              </text>
            </g>

            {/* Output letter sliding into glued banner */}
            {res > 0 && (
              <g opacity={res}>
                <Block
                  x={lerp(sx, gx, glue)}
                  y={lerp(292, 248, glue)}
                  w={bw}
                  h={bh + 12}
                  fill={C.yellow}
                  shadow={4}
                />
                <text
                  x={lerp(sx, gx, glue) + bw / 2}
                  y={lerp(292, 248, glue) + 52}
                  textAnchor="middle"
                  className="display"
                  fontSize={Math.min(38, bw * 0.52)}
                  fill={C.ink}
                >
                  {outCh}
                </text>
              </g>
            )}
          </g>
        );
      })}

      <g opacity={doneA}>
        <text x={500} y={404} textAnchor="middle" className="display" fontSize={32} fill={C.ink}>
          {total} letters. {isDec ? "decrypted." : "encrypted."}
        </text>
        <text x={500} y={442} textAnchor="middle" className="mono" fontSize={16} fill={C.ink} opacity={0.65}>
          {trace.paddedText} → {trace.output}
        </text>
      </g>
    </g>
  );
}
