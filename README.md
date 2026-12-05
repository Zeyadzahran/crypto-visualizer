# SHA-256 x-ray

An animated, step-by-step visualizer for SHA-256. Type a message and watch it go through every stage:

1. **text → bits**: each byte becomes 8 bits
2. **pad to 512**: message bits + `1` + zeros + 64-bit length
3. **16 → 64 words**: the message schedule, each new word built from 4 earlier ones with σ0 / σ1
4. **64 rounds**: the compression function on registers a–h (temp1, temp2, shift)
5. **add → hash**: add to H0–H7 and join into the final 256-bit hash

SHA-256 is implemented by hand in [`src/crypto/sha256.js`](src/crypto/sha256.js) so every intermediate value can be shown.

## Run

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

Built with React + Vite. The animation is plain SVG.
