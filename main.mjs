import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// MAP: byte -> mod-97 value (digit 0..9, letter either case 10..35), -1 = invalid.
// Storing mapped values during the scan folds uppercasing and validation
// into one table lookup; the pair tables then do one mod per two chars:
// rem' = (rem * PMUL[a*36+b] + PVAL[a*36+b]) % 97, where the multiplier is
// 10^(decimal width of a and b) and PVAL is their combined numeric value.
const MAP = new Int8Array(256).fill(-1);
for (let c = 48; c <= 57; c++) MAP[c] = c - 48;
for (let c = 65; c <= 90; c++) MAP[c] = c - 55;
for (let c = 97; c <= 122; c++) MAP[c] = c - 87;
const POW10 = [1, 10, 100, 1000, 10000];
const PVAL = new Int32Array(36 * 36);
const PMUL = new Int32Array(36 * 36);
for (let a = 0; a < 36; a++) {
  for (let b = 0; b < 36; b++) {
    const wa = a > 9 ? 2 : 1, wb = b > 9 ? 2 : 1;
    PMUL[a * 36 + b] = POW10[wa + wb];
    PVAL[a * 36 + b] = a * POW10[wb] + b;
  }
}

const norm = new Int8Array(64); // mapped values of current line (capped)

function processBuffer(buf) {
  // Output is at most 11 bytes/line; lines are at least 1 byte each in input
  // (except possibly a final unterminated line), so this bound is safe-ish
  // and we grow if ever needed.
  let out = Buffer.allocUnsafe(Math.max(64, buf.length));
  let o = 0;
  const n = buf.length;
  let i = 0;

  while (i < n) {
    // Collect one line: strip spaces, map each byte to its mod-97 value
    // (letters of either case map to 10..35, so this also uppercases).
    let len = 0;       // true normalized length
    let stored = 0;    // values stored in norm (<= 64)
    while (i < n) {
      const c = buf[i++];
      if (c === 10) break;                 // \n ends the line
      if (c === 32) continue;              // strip spaces
      if (c === 13 && (i >= n || buf[i] === 10)) continue; // CRLF / trailing CR
      if (stored < 64) norm[stored++] = MAP[c];
      len++;
    }

    if (o + 11 > out.length) {
      const bigger = Buffer.allocUnsafe(out.length * 2);
      out.copy(bigger);
      out = bigger;
    }

    // Country code: first two chars if both ASCII letters (mapped >= 10).
    let cc0 = 88, cc1 = 88; // 'X','X'
    if (len >= 2 && norm[0] >= 10 && norm[1] >= 10) {
      cc0 = norm[0] + 55; cc1 = norm[1] + 55;
    }

    let valid = false;
    if (len >= 15 && len <= 34 &&
        norm[0] >= 10 && norm[1] >= 10 &&
        norm[2] >= 0 && norm[2] <= 9 &&
        norm[3] >= 0 && norm[3] <= 9) {
      // Walk the rearranged sequence (chars[4..len) then chars[0..4)) two
      // values at a time; a -1 anywhere means an invalid body character.
      let rem = 0, idx = 4, remaining = len, ok = true;
      while (remaining >= 2) {
        const a = norm[idx]; idx = idx + 1 === len ? 0 : idx + 1;
        const b = norm[idx]; idx = idx + 1 === len ? 0 : idx + 1;
        if (a < 0 || b < 0) { ok = false; break; }
        const p = a * 36 + b;
        rem = (rem * PMUL[p] + PVAL[p]) % 97;
        remaining -= 2;
      }
      if (ok && remaining === 1) {
        const a = norm[idx];
        if (a < 0) ok = false;
        else rem = (rem * (a > 9 ? 100 : 10) + a) % 97;
      }
      valid = ok && rem === 1;
    }

    out[o++] = cc0;
    out[o++] = cc1;
    out[o++] = 32;
    if (valid) {
      out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; // VALID
    } else {
      out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
      out[o++] = 76; out[o++] = 73; out[o++] = 68; // INVALID
    }
    out[o++] = 10;
  }
  return out.subarray(0, o);
}

for (const name of readdirSync(inDir)) {
  if (!name.endsWith('.in')) continue;
  const buf = readFileSync(join(inDir, name));
  writeFileSync(join(outDir, name.slice(0, -3) + '.out'), processBuffer(buf));
}
