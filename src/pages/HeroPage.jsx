import { useState } from "react";
import { Block } from "../viz/Block";
import { C } from "../viz/util";
import HeroArtwork from "../components/HeroArtwork";

const CARDS = [
  {
    id: "sha256",
    num: "01",
    title: "SHA-256",
    tag: "hash",
    tagClass: "",
    desc: "Watch a message turn into bits, pad to 512, expand into 64 words, and crunch through 64 compression rounds.",
    stages: ["text → bits", "pad 512", "64 words", "64 rounds", "hash"],
    spec: "256-bit digest · FIPS 180-4",
    Art: ShaArt,
  },
  {
    id: "hill",
    num: "02",
    title: "HILL-26",
    tag: "matrix",
    tagClass: "sticker-red",
    desc: "Linear algebra meets classical crypto: letters become vectors, multiply by K mod 26, and invert via det⁻¹.",
    stages: ["text → nums", "key K / K⁻¹", "K × P", "mod 26", "cipher"],
    spec: "2×2 & 3×3 · mod 26 · enc/dec",
    Art: HillArt,
  },
  {
    id: "des",
    num: "03",
    title: "DES-64",
    tag: "feistel",
    tagClass: "sticker-blue",
    desc: "Inside the classic 16-round Feistel cipher: IP, 56-bit key schedule, E-box, 8 S-boxes, P-box, and FP.",
    stages: ["64-bit + IP", "16 subkeys", "F-function", "16 rounds", "FP → hex"],
    spec: "64-bit block · 56-bit key · FIPS 46-3",
    Art: DesArt,
  },
];

export default function HeroPage({ onNavigate }) {
  const [hovered, setHovered] = useState(null);

  return (
    <div className="page hero-page">
      <header className="hero-header">
        <div className="hero-title-row">
          <h1 className="hero-title">
            CRYPTO<span className="dash">-</span>VIZ
          </h1>
          <span className="sticker hero-sticker">x-ray lab</span>
        </div>
        <p className="hero-sub">
          Animated, step-by-step x-rays of cryptography. Type any input, scrub the timeline back and
          forth, and watch every bit, matrix cell, S-box lookup, and round unfold live.
        </p>

        <HeroArtwork activeId={hovered} onHover={setHovered} onNavigate={onNavigate} />
      </header>

      <section className="hero-grid" aria-label="Available algorithm visualizers">
        {CARDS.map((card) => {
          const Art = card.Art;
          return (
            <button
              key={card.id}
              type="button"
              className={`algo-card ${hovered === card.id ? "is-hovered" : ""}`}
              onMouseEnter={() => setHovered(card.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onNavigate(card.id)}
            >
              <div className="algo-card-top">
                <span className="algo-num">{card.num}</span>
                <span className={`card-badge ${card.tagClass}`}>{card.tag}</span>
              </div>

              <div className="algo-art">
                <Art />
              </div>

              <h2 className="algo-title">{card.title}</h2>
              <p className="algo-desc">{card.desc}</p>

              <div className="algo-stages">
                {card.stages.map((st) => (
                  <span key={st} className="stage-chip">
                    {st}
                  </span>
                ))}
              </div>

              <div className="algo-card-foot">
                <span className="algo-spec">{card.spec}</span>
                <span className="algo-cta">OPEN →</span>
              </div>
            </button>
          );
        })}
      </section>

      <footer className="hero-foot">
        <span className="foot-pill">HAND-ROLLED JS CRYPTO</span>
        <span className="foot-pill">PLAIN SVG ANIMATION</span>
        <span className="foot-pill">SPACE = PLAY / PAUSE</span>
        <span className="foot-pill">DRAG TIMELINE TO SCRUB</span>
      </footer>
    </div>
  );
}

function ShaArt() {
  const regs = ["a", "b", "c", "d", "e", "f", "g", "h"];
  return (
    <svg viewBox="0 0 320 130" className="card-svg" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <rect
          key={i}
          x={14 + i * 18.2}
          y={12}
          width={14}
          height={14}
          fill={i < 5 ? C.blue : i === 5 ? C.red : i < 13 ? C.grey : C.yellowDark}
          stroke={C.ink}
          strokeWidth={1.2}
        />
      ))}
      <Block x={22} y={40} w={118} h={24} fill={C.blueLight} stroke={C.blue} sw={1.8} shadow={2} />
      <text x={81} y={56} textAnchor="middle" className="mono" fontSize={11} fill={C.ink}>
        temp2 = Σ0+Maj
      </text>
      <Block x={158} y={40} w={140} h={24} fill="#ffd6cc" stroke={C.red} sw={1.8} shadow={2} />
      <text x={228} y={56} textAnchor="middle" className="mono" fontSize={11} fill={C.ink}>
        temp1 = h+Σ1+Ch+K+W
      </text>

      {regs.map((r, i) => (
        <g key={r}>
          <Block
            x={14 + i * 36.5}
            y={78}
            w={31}
            h={34}
            fill={i === 0 ? C.yellow : i === 4 ? C.red : C.card}
            shadow={2.5}
            sw={1.8}
          />
          <text
            x={14 + i * 36.5 + 15.5}
            y={100}
            textAnchor="middle"
            className="display"
            fontSize={14}
            fill={i === 4 ? "#fff" : C.ink}
          >
            {r}
          </text>
        </g>
      ))}
    </svg>
  );
}

function HillArt() {
  const mat = [
    [3, 3],
    [2, 5],
  ];
  const vec = [7, 4];
  const out = ["H", "I"];
  return (
    <svg viewBox="0 0 320 130" className="card-svg" aria-hidden="true">
      <path d="M 22 22 L 15 22 L 15 108 L 22 108" fill="none" stroke={C.ink} strokeWidth={2.5} />
      <path d="M 103 22 L 110 22 L 110 108 L 103 108" fill="none" stroke={C.ink} strokeWidth={2.5} />
      {mat.map((row, r) =>
        row.map((v, c) => (
          <g key={`${r}-${c}`}>
            <Block
              x={22 + c * 42}
              y={26 + r * 42}
              w={36}
              h={36}
              fill={r === 0 ? C.red : C.blue}
              shadow={2.5}
              sw={1.8}
            />
            <text
              x={40 + c * 42}
              y={50 + r * 42}
              textAnchor="middle"
              className="mono"
              fontSize={17}
              fill="#fff"
            >
              {v}
            </text>
          </g>
        )),
      )}

      <text x={126} y={72} textAnchor="middle" className="display" fontSize={20} fill={C.ink}>
        ×
      </text>

      {vec.map((v, i) => (
        <g key={i}>
          <Block x={144} y={26 + i * 42} w={36} h={36} fill={C.blueLight} shadow={2.5} sw={1.8} />
          <text x={162} y={50 + i * 42} textAnchor="middle" className="mono" fontSize={16} fill={C.ink}>
            {v}
          </text>
        </g>
      ))}

      <text x={214} y={58} textAnchor="middle" className="mono" fontSize={12} fill={C.ink}>
        mod 26
      </text>
      <text x={214} y={78} textAnchor="middle" className="display" fontSize={18} fill={C.red}>
        →
      </text>

      {out.map((ch, i) => (
        <g key={ch}>
          <Block x={250} y={26 + i * 42} w={42} h={36} fill={C.yellow} shadow={2.5} sw={1.8} />
          <text x={271} y={50 + i * 42} textAnchor="middle" className="display" fontSize={18} fill={C.ink}>
            {ch}
          </text>
        </g>
      ))}
    </svg>
  );
}

function DesArt() {
  return (
    <svg viewBox="0 0 320 130" className="card-svg" aria-hidden="true">
      <Block x={18} y={12} w={92} h={28} fill={C.blueLight} stroke={C.blue} sw={1.8} shadow={2.5} />
      <text x={64} y={31} textAnchor="middle" className="display" fontSize={14} fill={C.ink}>
        L₀ (32b)
      </text>

      <Block x={208} y={12} w={92} h={28} fill="#ffd6cc" stroke={C.red} sw={1.8} shadow={2.5} />
      <text x={254} y={31} textAnchor="middle" className="display" fontSize={14} fill={C.ink}>
        R₀ (32b)
      </text>

      <line x1={64} y1={40} x2={64} y2={62} stroke={C.blue} strokeWidth={2} />
      <path d="M 254 40 L 254 66 L 204 66" fill="none" stroke={C.red} strokeWidth={2} />
      <line x1={120} y1={66} x2={78} y2={66} stroke={C.red} strokeWidth={2} />
      <line x1={254} y1={66} x2={64} y2={88} stroke={C.ink} strokeWidth={2} strokeDasharray="4 3" />
      <line x1={64} y1={78} x2={254} y2={88} stroke={C.ink} strokeWidth={2} />

      <circle cx={64} cy={66} r={12} fill={C.yellow} stroke={C.ink} strokeWidth={2} />
      <text x={64} y={71} textAnchor="middle" className="display" fontSize={16} fill={C.ink}>
        ⊕
      </text>

      <Block x={120} y={50} w={84} h={30} fill={C.card} stroke={C.red} sw={1.8} shadow={2.5} />
      <text x={162} y={70} textAnchor="middle" className="mono" fontSize={12} fill={C.red}>
        F(R, Kᵢ)
      </text>

      <Block x={18} y={90} w={92} h={28} fill={C.blueLight} stroke={C.blue} sw={1.8} shadow={2.5} />
      <text x={64} y={109} textAnchor="middle" className="display" fontSize={14} fill={C.ink}>
        L₁ = R₀
      </text>

      <Block x={208} y={90} w={92} h={28} fill={C.yellow} sw={1.8} shadow={2.5} />
      <text x={254} y={109} textAnchor="middle" className="display" fontSize={14} fill={C.ink}>
        R₁ = L⊕F
      </text>
    </svg>
  );
}
