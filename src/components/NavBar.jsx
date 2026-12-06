const ITEMS = [
  { id: "sha256", label: "SHA-256" },
  { id: "hill", label: "HILL" },
  { id: "des", label: "DES" },
];

export default function NavBar({ current, onNavigate }) {
  return (
    <nav className="nav" aria-label="Algorithm navigation">
      <button type="button" className="nav-btn nav-home" onClick={() => onNavigate("home")}>
        ← CRYPTO-VIZ
      </button>
      <div className="nav-tabs">
        {ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-btn ${current === item.id ? "active" : ""}`}
            aria-current={current === item.id ? "page" : undefined}
            onClick={() => onNavigate(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
