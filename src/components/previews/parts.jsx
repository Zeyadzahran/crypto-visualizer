import { C } from "../../scenes/util";
import { pointOnPath } from "./live";

export function PreviewSvg({ viewBox, children }) {
  return (
    <svg viewBox={viewBox} className="card-svg" aria-hidden="true">
      {children}
    </svg>
  );
}

// A small square moving along a wire (DES preview)
export function PulsePacket({ pts, t, color = C.red, size = 6 }) {
  const [x, y] = pointOnPath(pts, t);
  return (
    <rect x={x - size / 2} y={y - size / 2} width={size} height={size} fill={color} stroke={C.ink} strokeWidth={1.6} />
  );
}
