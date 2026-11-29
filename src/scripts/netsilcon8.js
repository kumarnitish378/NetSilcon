// Bit-exact JavaScript port of the NetSilcon-6x4-8IO int8 network (8 -> 6 -> 6 -> 6 -> 6 -> 8).
// Same maths as python/model/nn8.py and fpga/rtl/nn_layer.v in NetSilcon-FPGA (branch netsilcon-6x4-8io):
//   acc = bias16 + Σ x_i · w_i            (20-bit signed accumulator; JS numbers are exact here)
//   hidden: acc = max(acc, 0)              (ReLU)
//   y = (acc + 2^(s-1)) >> s               (round, arithmetic shift; no rounding term when s = 0)
//   clamp to 0..127 (hidden) or -128..127 (output)
// The chip's decision: class = index of the largest output, the first one wins a tie.
import { crc16 } from './netsilcon.js';
export { crc16 };

export const SIZES8 = [8, 6, 6, 6, 6, 8];
export const LATENCY8 = 26;                 // clocks, measured on the Tang Nano 20K

/** Run one inference. x: 8 ints 0..127. Returns { out:[y0..y7], layers:[[...] per layer incl. input], cls } */
export function infer8(model, x) {
  const { weights: w, biases: b, shifts: sh } = model;
  let a = x.slice(0, 8);
  const layers = [a];
  let wi = 0, bi = 0;
  for (let l = 0; l < 5; l++) {
    const nIn = SIZES8[l], nOut = SIZES8[l + 1], s = sh[l];
    const out = new Array(nOut);
    for (let j = 0; j < nOut; j++) {
      let acc = b[bi + j];
      for (let i = 0; i < nIn; i++) acc += a[i] * w[wi + j * nIn + i];
      if (l < 4 && acc < 0) acc = 0;
      const y = Math.floor((acc + (s ? 2 ** (s - 1) : 0)) / 2 ** s);
      out[j] = l < 4 ? Math.min(Math.max(y, 0), 127) : Math.min(Math.max(y, -128), 127);
    }
    wi += nIn * nOut; bi += nOut; a = out; layers.push(out);
  }
  let cls = 0;
  for (let k = 1; k < 8; k++) if (a[k] > a[cls]) cls = k;
  return { out: a, layers, cls };
}

/** The 273-byte model image: 204 int8 weights, 32 int16 biases (low byte first), 5 shifts */
export function modelImage8(model) {
  const img = [];
  for (const w of model.weights) img.push(w & 0xff);
  for (const b of model.biases) img.push(b & 0xff, (b >> 8) & 0xff);
  for (const s of model.shifts) img.push(s & 0xff);
  return img;
}

/** Check every golden vector [x0..x7, y0..y7]. Returns { pass, total } */
export function selfTest8(model) {
  let pass = 0;
  for (const t of model.tests) {
    const { out } = infer8(model, t.slice(0, 8));
    if (out.every((v, k) => v === t[8 + k])) pass++;
  }
  return { pass, total: model.tests.length };
}
