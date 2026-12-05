import { useEffect, useRef, useState } from "react";

// Plays a timeline from 0 to `total` ms using requestAnimationFrame.
export function usePlayer(total) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const speedRef = useRef(speed);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const isPlaying = playing && time < total;

  useEffect(() => {
    if (!isPlaying) return;
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = now - last;
      last = now;
      setTime((t) => Math.min(total, t + dt * speedRef.current));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, total]);

  return {
    time,
    isPlaying,
    speed,
    seek: (t) => setTime(Math.max(0, Math.min(total, t))),
    restart: () => {
      setTime(0);
      setPlaying(true);
    },
    toggle: () => {
      if (isPlaying) return setPlaying(false);
      if (time >= total) setTime(0);
      setPlaying(true);
    },
    toggleSpeed: () => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 0.5 : 1)),
  };
}
