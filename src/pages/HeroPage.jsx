import DesPreview from "../components/previews/DesPreview";
import HillPreview from "../components/previews/HillPreview";
import ScenePreview from "../components/previews/ScenePreview";
import ShaPreview from "../components/previews/ShaPreview";
import { CIPHERS } from "../viz/ciphers";

const ACCENTS = [
  { "--accent": "var(--yellow)", "--accent-ink": "var(--ink)" },
  { "--accent": "var(--red)", "--accent-ink": "#fff" },
  { "--accent": "var(--blue)", "--accent-ink": "#fff" },
];

// Cards for ciphers that use the shared CipherPage, in one group
const cardsFor = (group) =>
  CIPHERS.filter((c) => (c.group ?? "classical") === group).map((c) => ({
    id: c.id,
    title: c.title,
    stages: c.stages,
    Art: () => <ScenePreview cipher={c} />,
  }));

const MODERN = [
  { id: "sha256", title: "SHA-256", stages: ["bits", "pad 512", "64 words", "64 rounds", "hash"], Art: ShaPreview },
  { id: "des", title: "DES-64", stages: ["IP", "16 keys", "F-box", "16 rounds", "FP"], Art: DesPreview },
  ...cardsFor("modern"),
];

const CLASSICAL = [
  { id: "hill", title: "HILL-26", stages: ["numbers", "key K", "K × P", "mod 26", "cipher"], Art: HillPreview },
  ...cardsFor("classical"),
];

const SECTIONS = [
  { title: "Modern", cards: MODERN },
  { title: "Classical", cards: CLASSICAL },
];

export default function HeroPage({ onNavigate }) {
  return (
    <div className="page hero-page">
      <header className="hero-header">
        <div className="hero-title-row">
          <h1 className="hero-title">
            CRYPTO<span className="dash">-</span>VIZ
          </h1>
        </div>
      </header>

      {SECTIONS.map((section) => (
        <section key={section.title} className="hero-section" aria-label={`${section.title} algorithms`}>
          <h2 className="hero-section-title">{section.title}</h2>
          <div className="hero-grid">
            {section.cards.map((card, i) => {
              const Art = card.Art;
              return (
                <button
                  key={card.id}
                  type="button"
                  className="algo-card"
                  style={ACCENTS[i % ACCENTS.length]}
                  onClick={() => onNavigate(card.id)}
                >
                  <h2 className="algo-title">{card.title}</h2>

                  <div className="algo-art">
                    <Art />
                  </div>

                  {/* Step track: numbered stops on a line; the last stop uses the card's accent */}
                  <ol className="algo-stages" style={{ "--n": card.stages.length }}>
                    {card.stages.map((st, k) => (
                      <li key={st}>
                        <span className="stage-num">{k + 1}</span>
                        {st}
                      </li>
                    ))}
                  </ol>

                  <div className="algo-card-foot">
                    <span className="algo-cta">OPEN →</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
