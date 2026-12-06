import { useEffect, useState } from "react";
import HeroPage from "./pages/HeroPage";
import CipherPage from "./pages/CipherPage";
import { CIPHER_BY_ID } from "./viz/ciphers";

const ROUTES = new Set(["home", ...Object.keys(CIPHER_BY_ID)]);

function readRoute() {
  const clean = window.location.hash.replace(/^#\/?/, "").toLowerCase();
  return ROUTES.has(clean) ? clean : "home";
}

export default function App() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = (next) => {
    const target = ROUTES.has(next) ? next : "home";
    const hash = target === "home" ? "#/" : `#/${target}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  if (CIPHER_BY_ID[route]) return <CipherPage key={route} cipher={CIPHER_BY_ID[route]} onNavigate={navigate} />;
  return <HeroPage onNavigate={navigate} />;
}
