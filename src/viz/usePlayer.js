import { useCallback, useEffect, useRef, useState } from "react";

// Plays a timeline from 0 to `total` ms using requestAnimationFrame.
export function usePlayer(total) {
  const [time, setTime] = useState(0);
  const [prevTotal, setPrevTotal] = useState(total);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);

  if (prevTotal !== total) {
    setPrevTotal(total);
    if (time > total) setTime(total);
  }

  const clampedTime = Math.min(time, total);
  const isPlaying = playing && clampedTime < total;

  const speedRef = useRef(speed);
  const totalRef = useRef(total);
  const isPlayingRef = useRef(isPlaying);
  const timeRef = useRef(clampedTime);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);
  useEffect(() => {
    totalRef.current = total;
  }, [total]);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    timeRef.current = clampedTime;
  }, [clampedTime]);

  useEffect(() => {
    if (!isPlaying) return;
    let raf;
    let last = null;
    const tick = (now) => {
      const dt = last === null ? 0 : Math.max(0, Math.min(now - last, 100));
      last = now;
      setTime((t) => Math.max(0, Math.min(totalRef.current, t + dt * speedRef.current)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const seek = useCallback((t) => {
    setTime(Math.max(0, Math.min(totalRef.current, t)));
  }, []);

  const restart = useCallback(() => {
    setTime(0);
    setPlaying(true);
  }, []);

  const toggle = useCallback(() => {
    if (isPlayingRef.current) {
      setPlaying(false);
      return;
    }
    if (timeRef.current >= totalRef.current) {
      setTime(0);
    }
    setPlaying(true);
  }, []);

  const pause = useCallback(() => setPlaying(false), []);

  const toggleSpeed = useCallback(() => {
    setSpeed((s) => (s === 1 ? 2 : s === 2 ? 0.5 : 1));
  }, []);

  return {
    time: clampedTime,
    isPlaying,
    speed,
    seek,
    restart,
    toggle,
    pause,
    toggleSpeed,
  };
}

// Replays from the start shortly after the inputs in `deps` stop changing
// (skips the first render, which already plays from 0).
export function useRestartOnChange(restart, deps) {
  const didMount = useRef(false);
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    const id = setTimeout(restart, 450);
    return () => clearTimeout(id);
  }, [restart, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
}
