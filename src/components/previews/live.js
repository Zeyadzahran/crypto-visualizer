import { useEffect, useState } from "react";

// Helpers for the live, looping previews in the home page cards.
// The SHA-256, Hill and DES previews run the real algorithm on a sample word
// that changes every 6 seconds; they share one viewBox size (274 × 196).

const SAMPLES = ["CRYPTO", "FEISTEL", "MATRIX", "CIPHER", "XRAY!!"];

// Seconds since the component mounted, updated every animation frame.
export function useLiveSeconds() {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    let raf;
    let t0 = null;
    const tick = (now) => {
      if (t0 === null) t0 = now;
      setSec((now - t0) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return sec;
}

export const sampleWord = (sec) => SAMPLES[Math.floor(sec / 6) % SAMPLES.length];

// Point along a polyline at normalized progress t in [0, 1]
export function pointOnPath(pts, t) {
  let total = 0;
  const lens = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    lens.push(d);
    total += d;
  }
  let target = (((t % 1) + 1) % 1) * total;
  for (let i = 0; i < lens.length; i++) {
    if (target <= lens[i] || i === lens.length - 1) {
      const f = lens[i] === 0 ? 0 : target / lens[i];
      return [
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f,
      ];
    }
    target -= lens[i];
  }
  return pts[0];
}

export const polyPoints = (pts) => pts.map((p) => p.join(",")).join(" ");
