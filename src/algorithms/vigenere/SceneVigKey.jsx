import { Hint, Note, Tile } from "../../components/parts";
import { C, appear, rowLayout } from "../../scenes/util";

const KEY_FILLS = [C.blueLight, "#ffd6cc"];

// Vigenère scene 1: the key repeats under the message.
export default function SceneVigKey({ trace, p }) {
  const { steps } = trace;
  if (steps.length === 0) return <Note>type letters A–Z to start</Note>;
  const { w, x } = rowLayout(steps.length, { maxW: 64, gap: 8 });
  const h = Math.min(78, w * 1.3);
  return (
    <g>
      <Hint>key “{trace.key}” repeats until it covers the message</Hint>
      <text x={40} y={215} className="mono" fontSize={14} fill={C.ink} opacity={0.6}>
        {trace.mode === "decrypt" ? "cipher" : "text"}
      </text>
      <text x={40} y={345} className="mono" fontSize={14} fill={C.ink} opacity={0.6}>
        key
      </text>
      {steps.map((s, i) => {
        const show = appear(p, 0.2 + (i / steps.length) * 0.6, 0.28 + (i / steps.length) * 0.6);
        const lap = Math.floor(i / trace.key.length);
        return (
          <g key={i}>
            <Tile x={x(i)} y={180} w={w} h={h} ch={s.ch} sub={s.x} opacity={appear(p, 0, 0.15)} />
            <Tile x={x(i)} y={310} w={w} h={h} ch={s.kch} sub={s.k} fill={KEY_FILLS[lap % 2]} opacity={show} />
          </g>
        );
      })}
      <text x={500} y={470} textAnchor="middle" className="mono" fontSize={17} fill={C.ink} opacity={appear(p, 0.85, 0.95) * 0.75}>
        {trace.mode === "decrypt" ? "each letter shifts back by the key letter under it" : "each letter shifts forward by the key letter under it"}
      </text>
    </g>
  );
}
