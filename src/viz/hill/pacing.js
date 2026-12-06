// Hill pacing: the first vector block plays slowly so you can trace every product,
// the rest speed up.

const SLOW_BLOCKS = 1;
const SLOW_BLOCK_MS = 3800;
const FAST_BLOCK_MS = 1800;

export const hillBlockStart = (b) =>
  b <= SLOW_BLOCKS
    ? b * SLOW_BLOCK_MS
    : SLOW_BLOCKS * SLOW_BLOCK_MS + (b - SLOW_BLOCKS) * FAST_BLOCK_MS;

export const hillBlockDuration = (b) => (b < SLOW_BLOCKS ? SLOW_BLOCK_MS : FAST_BLOCK_MS);
