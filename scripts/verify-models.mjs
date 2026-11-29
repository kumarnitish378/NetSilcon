// Checks the JavaScript ports against every golden vector in src/data/models/*.json (NetSilcon-6x4,
// 201-byte image) and src/data/models8/*.json (NetSilcon-6x4-8IO, 273-byte image), and checks that
// the computed CRC-16 of each model image matches the file.
import fs from 'node:fs';
import { selfTest, modelImage, crc16 } from '../src/scripts/netsilcon.js';
import { selfTest8, modelImage8 } from '../src/scripts/netsilcon8.js';
let ok = true;
for (const [dir, test, image, n] of [['models', selfTest, modelImage, 201], ['models8', selfTest8, modelImage8, 273]]) {
  for (const f of fs.readdirSync(new URL(`../src/data/${dir}/`, import.meta.url)).filter((x) => x.endsWith('.json'))) {
    const m = JSON.parse(fs.readFileSync(new URL(`../src/data/${dir}/${f}`, import.meta.url)));
    const r = test(m);
    const img = image(m);
    const crc = crc16(img).toString(16).toUpperCase().padStart(4, '0');
    const good = r.pass === r.total && crc === m.crc16.toUpperCase() && img.length === n;
    ok &&= good;
    console.log(`${good ? 'PASS' : 'FAIL'}  ${(dir + '/' + f).padEnd(26)} ${r.pass}/${r.total} bit-exact  CRC ${crc} (file ${m.crc16})  ${img.length}-byte image`);
  }
}
process.exit(ok ? 0 : 1);
