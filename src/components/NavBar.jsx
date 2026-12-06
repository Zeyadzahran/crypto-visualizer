// Top bar on every algorithm page: a button back to the home page (the algorithm cards).
export default function NavBar({ onNavigate }) {
  return (
    <nav className="nav" aria-label="Back to home">
      <button type="button" className="nav-btn nav-home" onClick={() => onNavigate("home")}>
        ← CRYPTO-VIZ
      </button>
    </nav>
  );
}
