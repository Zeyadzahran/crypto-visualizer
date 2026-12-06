# CryptoViz — Cryptography X-Ray Lab

An animated, step-by-step visual x-ray for **SHA-256**, **DES**, **AES-128**, **Hill** and seven classical ciphers. Type any input, scrub the timeline back and forth, and inspect every intermediate bit, matrix product, subkey, S-box lookup, and round live.

Built with React + Vite. All cryptographic algorithms are implemented by hand in pure JavaScript (zero crypto libraries) and animated in plain SVG.

## Visualizers

### Hero Lab (`#/`)
Algorithm cards in two groups (modern and classical), each with a live SVG preview running the real algorithm.

### 01 · SHA-256 (`#/sha256`)
Full FIPS 180-4 single-block trace (`src/algorithms/sha256.js`):
1. **text → bits**: each byte flips into 8 bits
2. **pad to 512**: message bits + `1` bit + zeros + 64-bit length
3. **16 → 64 words**: message schedule with flying source words and `σ0` / `σ1`
4. **64 rounds**: compression function on registers `a`–`h` (`temp1`, `temp2`, register shift); `‹ round` / `round ›` pause on the end of each round
5. **add → hash**: add to `H0`–`H7` and glue into the final 256-bit hash

### 02 · Hill Cipher (`#/hill`)
Hand-rolled mod-26 polygraphic cipher (`src/algorithms/hill.js`) supporting **2×2 & 3×3 editable key matrices**, **Encrypt / Decrypt** modes, one-click output swap, and presets from the course examples (`2×2 sheet` ATTACK → FKMFIO, `3×3 CIPHERING` SAFEMESSAGES → HDSIOEYQOCAA, `3×3 lecture` PAYMOREMONEY → LNSHDLEWMTRW):
1. **text → nums**: maps `A=0..Z=25`, pads with `X`, and groups into `n×1` vectors
2. **key matrix K / K⁻¹**: computes `det(K) mod 26`, checks `gcd(det, 26) = 1`, and derives `K⁻¹ mod 26`
3. **K × P** (or **K⁻¹ × C**): row-by-row dot-product animation per vector block
4. **mod 26**: subtracts multiples of 26 and maps remainders onto a live 26-letter alphabet tape
5. **ciphertext / plaintext**: glues output tiles into the final string

### 03 · DES (`#/des`)
Full FIPS 46-3 64-bit Feistel block cipher (`src/algorithms/des.js`) supporting **Encrypt / Decrypt** (reversed subkey schedule `K16..K1`), **HEX (64-bit)** and **ASCII (8-byte)** inputs (switching keeps the same bytes; unprintable bytes show as `\xHH`), one-click output swap, and verified presets (including the official FIPS test vector `0123456789ABCDEF` + `133457799BBCDFF1` → `85E813540F0AB405`):
1. **64-bit + IP**: Initial Permutation wire transfer and `L0` / `R0` 32-bit split
2. **16 subkeys**: `PC-1` parity drop (64 → 56 bits), `C`/`D` circular shifts, and `PC-2` compression into `K1..K16`
3. **F-function**: Round 1 deep x-ray (`E-box` 32→48, `⊕ K`, all 8 `S1..S8` row/col lookups, `P-box`)
4. **16 rounds**: animated Feistel criss-cross (`Lᵢ = Rᵢ₋₁`, `Rᵢ = Lᵢ₋₁ ⊕ F(Rᵢ₋₁, Kᵢ)`)
5. **FP → hex**: final 32-bit swap (`R16 || L16`), `FP` (`IP⁻¹`), and glued 64-bit hex output

### AES-128 (`#/aes`)
- **AES-128**: one 16-byte block (text padded with zero bytes; decrypt takes 32 hex digits). Shows text → 4×4 state, key expansion into 11 round keys, the first AddRoundKey, a round-1 x-ray (SubBytes with the S-box, ShiftRows, MixColumns, AddRoundKey), all 10 rounds, and the output. Logic in `src/algorithms/aes.js`.

### Classical ciphers
Playfair (`#/playfair`), Vigenère (`#/vigenere`), Monoalphabetic (`#/mono`), Vernam (`#/vernam`), Rail Fence (`#/railfence`), Row Transposition (`#/rowtrans`) and Affine (`#/affine`).
Each cipher has its own folder in `src/algorithms/`.
Defaults use the lecture examples (Playfair MONARCHY, Vigenère DECEPTIVE, the monoalphabetic DKVQ… key, row transposition key `3421567`).
The row transposition key lists the columns in the order they are read (`3421567` reads column 3 first), and a short last row is padded with X, Y, Z.
Vernam XORs 5-bit letter codes (A=0 … Z=25), so its output is shown as bits.

## Code layout

- `src/algorithms/<name>/` — one self-contained folder per algorithm: the hand-written math (`<name>.js`, returns a trace of every intermediate value), its animated SVG scenes (`Scene*.jsx`, each a pure function of the trace and its progress `p` from 0 to 1), and its entry (`cipher.js`: inputs, keys, presets, scene list). `index.js` lists all entries.
- `src/scenes/` — scene helpers: animation math and colors (`util.js`), the timeline (`sceneTimeline.js`) and the player hook.
- `src/pages/` — `CipherPage.jsx` is the one page every algorithm uses; `HeroPage.jsx` is the home page.
- `src/components/` — shared components: the player bar, the stage frame, the scene building blocks (`parts.jsx`, `Block.jsx`), the closing result scene of the classical ciphers, and the home card previews.

## Controls

- **Play / Pause**: click `▶` / `❚❚` or press `Space`
- **Restart**: click `↺`
- **Speed**: toggle `0.5×` / `1×` / `2×`
- **Scrub**: drag anywhere along the segmented timeline bar

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Scripts

- `npm run dev` — start Vite dev server
- `npm run build` — production bundle (`dist/`)
- `npm run lint` — run `oxlint`
- `npm run preview` — preview production build
