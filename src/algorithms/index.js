// Every algorithm lives in its own folder here: the math and trace (<name>.js),
// its scenes and its entry (cipher.js). The page (CipherPage), the router and
// the home page cards all read from the list below, so adding an algorithm means
// adding a folder and listing its entry here.
//
// Entry fields (optional ones marked ?):
//   group        – "modern" or "classical" (default) — where it shows on the home page
//   title, sample – page title and the starting message
//   maxChars     – message length limit, a number or (mode, keys) → number
//   cleanMessage? – (raw, { max, mode, keys, prev }) → allowed message (default: letters A–Z)
//   countLabel?  – (message, keys) → text of the counter next to the input (default "n/max")
//   placeholder? – (mode, keys) → input placeholder text
//   keys         – key inputs, each one of:
//                    text box: { name, label, initial, clean(raw, { keys, prev }), width }
//                    choices:  { name, label, initial, choices: [[value, label], …] }
//                    custom:   { name, initial, Editor } — Editor gets { value, onChange, trace }
//   onKeysChange? – (prevKeys, nextKeys, drafts) → { keys, drafts }, to rewrite inputs when a key changes
//   presets?     – [{ id, label, message, keys }] buttons that load an example
//   trace        – (message, keys, mode) → trace object (`error` set when the input can't be used)
//   scenes       – (trace) → [{ id, label, dur (ms), View }]; View gets { trace, p, local, keys, dur }
//   modes?       – false when there is no encrypt/decrypt (SHA-256, Vernam)
//   swapInput?   – (trace, keys) → output as input for the other mode, or null if it can't be typed there
//   steps?       – (timeline) → { name, times } for the player's ‹ / › step buttons
//   resultLabel?, resultMeta? – (mode) → label and (trace) → extra text for the result line
//   stages       – short labels for the home page card
//   preview / Preview – id of the scene that loops on the home card, or a custom card component
//   resultIn?    – (on the trace) input text to show in the result scene

import { sha256 } from "./sha256/cipher";
import { des } from "./des/cipher";
import { aes } from "./aes/cipher";
import { hill } from "./hill/cipher";
import { playfair } from "./playfair/cipher";
import { vigenere } from "./vigenere/cipher";
import { mono } from "./mono/cipher";
import { vernam } from "./vernam/cipher";
import { railFence, rowTrans } from "./transposition/cipher";
import { affine, caesar } from "./affine/cipher";

export const CIPHERS = [sha256, des, aes, hill, playfair, vigenere, mono, vernam, railFence, rowTrans, caesar, affine];

export const CIPHER_BY_ID = Object.fromEntries(CIPHERS.map((c) => [c.id, c]));

// Fresh key values for a cipher: { keyName: initialValue }
export const initialKeys = (cipher) => Object.fromEntries(cipher.keys.map((k) => [k.name, k.initial]));
