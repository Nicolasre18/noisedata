const assert = require('node:assert/strict');
require('../rs.js');
const RS = globalThis.SNrs;

function deterministic(n, seed) { const b = new Uint8Array(n); for (let i = 0; i < n; i++) b[i] = (i * seed + 3) & 255; return b }

const data = deterministic(RS.DATA, 11);
const code = RS.encodePacket(data);
assert.equal(code.length, RS.BLOCK, 'encoded packet length should equal BLOCK');
const decoded = RS.decodePacket(code);
assert.deepEqual(decoded, data, 'clean codeword should decode to exact data');

for (const errors of [0, 1, 4, 8]) {
  const damaged = code.slice();
  for (let e = 0; e < errors; e++) damaged[(e * 37) % RS.BLOCK] ^= 0xff;
  assert.deepEqual(RS.decodePacket(damaged).slice(), data, `${errors} random errors should be corrected within one interleave`);
}

for (const I of [0, 1, 2]) {
  const perGroup = 8;
  const damaged = code.slice();
  for (let e = 0; e < perGroup && I * RS.N + e < RS.BLOCK; e++) { damaged[I * RS.N + e] ^= 0xff }
  assert.deepEqual(RS.decodePacket(damaged).slice(), data, `8 errors in interleave ${I} should be corrected`);
}

assert.throws(() => RS.decodePacket(code.slice().fill(0xff, 0, 17)), /too many errors/, '17 corrupt bytes in one interleave must be uncorrectable');

const interleaveDamage = code.slice();
for (let e = 0; e < 9; e++) interleaveDamage[e] ^= 0xff;
assert.throws(() => RS.decodePacket(interleaveDamage), /too many errors/, '9 errors in a single interleave must be uncorrectable');

assert.equal(RS.N, 255);
assert.equal(RS.K, 239);
assert.equal(RS.PARITY, 16);
assert.equal(RS.DATA, 717);
assert.equal(RS.BLOCK, 765);
console.log('rs tests: PASS');
