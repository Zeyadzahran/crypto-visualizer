import { rowLayout } from "../../scenes/util";

// Layout shared by the Rail Fence and Row Transposition scenes. The trace describes a grid
// (`cells` with r, c, ch), the order letters go in (`fillOrder`) and the order
// they come out (`readOrder`). Rail fence also draws its zigzag; row transposition
// draws the column numbers and their read order above the columns.

export const ROW_IN = 96;
export const ROW_OUT = 520;

export function layout(trace) {
  const { rows, cols } = trace;
  const top = trace.key ? 210 : 175;
  // rail fence leaves room on the left for the "rail N" labels
  const left = trace.zigzag ? 130 : 50;
  const width = trace.zigzag ? 820 : 900;
  const cw = Math.min(70, width / cols);
  const ch = Math.min(64, (ROW_OUT - 40 - top) / rows, cw * 1.1);
  const x0 = left + (width - cols * cw) / 2;
  const cellX = (c) => x0 + c * cw;
  const cellY = (r) => top + r * ch;
  const n = trace.cells.length;
  const strip = rowLayout(n, { maxW: 46, gap: 5 });
  return { cw, ch, cellX, cellY, top, strip, sh: Math.min(46, strip.w * 1.1) };
}
