import OpView from "./OpView";

export default function SceneAesFirstKey({ trace, p }) {
  return <OpView op={trace.initial} t={p} />;
}
