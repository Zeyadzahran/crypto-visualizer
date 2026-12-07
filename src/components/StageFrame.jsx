// The SVG "screen" every page draws its current scene into: step number,
// step name, then the scene itself (children).
export default function StageFrame({ now, children }) {
  return (
    <svg viewBox="0 0 1000 600" className="stage-svg" role="img" aria-label={now.scene.label}>
      <text x={40} y={70} className="cap-num">
        0{now.index + 1}
      </text>
      <text x={92} y={70} className="cap">
        {now.scene.label}
      </text>
      {children}
    </svg>
  );
}
