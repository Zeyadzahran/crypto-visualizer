import { useState } from "react";
import { mod } from "../crypto/mod26";

// Hill key editor for the cipher page: an n×n grid of numbers (stored mod 26)
// and a badge saying whether det(K) is invertible mod 26.
// `value` is the matrix, `onChange` gets a new matrix, `trace` is the Hill trace.
export default function MatrixKeyEditor({ value, onChange, trace }) {
  // the cell being typed in keeps its raw text ("", "-", "30") until it loses focus
  const [editing, setEditing] = useState(null);
  const n = value.length;

  const onCell = (r, c, text) => {
    if (!/^-?\d*$/.test(text)) return;
    setEditing({ r, c, text });
    const v = Number.parseInt(text, 10);
    if (!Number.isNaN(v)) {
      onChange(value.map((row, ri) => row.map((x, ci) => (ri === r && ci === c ? mod(v, 26) : x))));
    }
  };

  return (
    <div className="key-field">
      <span className="tool-label">
        K ({n}×{n})
      </span>
      <div className="mini-matrix" style={{ gridTemplateColumns: `repeat(${n}, 44px)` }}>
        {value.map((row, r) =>
          row.map((x, c) => (
            <input
              key={`${r}-${c}`}
              type="text"
              inputMode="numeric"
              value={editing?.r === r && editing?.c === c ? editing.text : String(x)}
              onChange={(e) => onCell(r, c, e.target.value)}
              onBlur={() => setEditing(null)}
              aria-label={`Key matrix row ${r + 1} column ${c + 1}`}
            />
          )),
        )}
      </div>
      <span className={`status-badge ${trace.invertible ? "ok" : "bad"}`}>
        det={trace.detMod26} {trace.invertible ? "✓" : "✗"}
      </span>
    </div>
  );
}
