# CryptoViz — Cryptography X-Ray Lab

Watch cryptography algorithms run step by step. Type any input, scrub the timeline, and see every bit, subkey, S-box lookup and round.

![Home page](docs/home.gif)

Covers **SHA-256**, **DES**, **AES-128** and 9 classical ciphers: Hill, Playfair, Vigenère, Monoalphabetic, Vernam, Rail Fence, Row Transposition, Caesar and Affine. All the math is written by hand (no crypto libraries) and animated in plain SVG with React.

| SHA-256 | DES |
| --- | --- |
| ![SHA-256 rounds](docs/sha256.gif) | ![DES rounds](docs/des.gif) |
| **AES-128** | **Hill** |
| ![AES round 1](docs/aes.gif) | ![Hill K × P](docs/hill.gif) |
| **Playfair** | |
| ![Playfair rules](docs/playfair.gif) | |

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173. Press `Space` to play / pause, and drag the timeline to scrub.

## Add an algorithm

Each algorithm lives in `src/algorithms/<name>/`: the math (`<name>.js`, returns a trace of every step), its animated scenes (`Scene*.jsx`) and its entry (`cipher.js`). Add the entry to `CIPHERS` in `src/algorithms/index.js` and it gets a page, a route and a home card. The entry fields are documented at the top of that file.
