import { useEffect, useState } from "react";
import HeroPage from "./pages/HeroPage";
import Sha256Page from "./pages/Sha256Page";
import HillPage from "./pages/HillPage";
import DesPage from "./pages/DesPage";
import CipherPage from "./pages/CipherPage";
import { CIPHER_BY_ID } from "./viz/ciphers";

const ROUTES = new Set(["home", "sha256", "hill", "des", ...Object.keys(CIPHER_BY_ID)]);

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

  if (route === "sha256") return <Sha256Page onNavigate={navigate} />;
  if (route === "hill") return <HillPage onNavigate={navigate} />;
  if (route === "des") return <DesPage onNavigate={navigate} />;
  if (CIPHER_BY_ID[route]) return <CipherPage key={route} cipher={CIPHER_BY_ID[route]} onNavigate={navigate} />;
  return <HeroPage onNavigate={navigate} />;
}
