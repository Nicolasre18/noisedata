const assert = require('node:assert/strict');
require('../bitrate.js');
require('../rs.js');
const B = globalThis.SNbitrate;
const RS = globalThis.SNrs;

assert.equal(B.RS_DATA, 717, 'RS_DATA should be 717');
assert.equal(B.RS_BLOCK, 765, 'RS_BLOCK should be 765');
assert.equal(B.GRID, 32);
assert.equal(B.FPS, 12);

// effective bitrate: 3000 bytes payload, 5 packets (3000/717 ceil 5), repeat 1 => total 11 frames, duration 0.91s, bps = 3000*8/0.91 ≈ 26200
{
  const streamLength = 3000;
  const packetCount = Math.ceil(streamLength / B.RS_DATA); // 5
  const bps = B.estimateEffectiveBitrate(streamLength, packetCount, 1);
  const expectedDuration = (packetCount * 1 + 6) / B.FPS;
  const expectedBps = (streamLength * 8) / expectedDuration;
  assert.equal(bps, expectedBps, 'effective bitrate should match formula');
  assert.ok(bps > 10000 && bps < 100000, 'bitrate should be in plausible range for 3KB payload');
}

// overhead: 5 packets * (22 header + 48 parity) = 350 bytes
{
  const overhead = B.estimateOverhead(5);
  assert.equal(overhead, 5 * (22 + 48), 'overhead per packet = header + parity');
}

// max throughput at repeat 1: 12 packets/sec *717 = 8604 bytes/sec
{
  assert.equal(B.maxPayloadThroughput(1), 12 * RS.DATA);
  assert.equal(B.maxPayloadThroughput(2), 6 * RS.DATA);
  assert.ok(B.maxPayloadThroughput(1) > B.maxPayloadThroughput(2), 'lower repeat gives higher throughput');
}

// recommendRepeat heuristic
{
  assert.equal(B.recommendRepeat(0.0005), 1);
  assert.equal(B.recommendRepeat(0.002), 2);
  assert.equal(B.recommendRepeat(0.01), 3);
}

// calibration table sanity
{
  assert.ok(Array.isArray(B.CALIBRATION) && B.CALIBRATION.length >= 3);
  for (const row of B.CALIBRATION) assert.ok(typeof row.ber === 'number' && typeof row.correctable === 'boolean');
  assert.equal(B.CALIBRATION[0].correctable, true);
  assert.equal(B.CALIBRATION[B.CALIBRATION.length - 1].correctable, false);
}

// wire size includes padding
{
  const wire = B.estimateWireSize(1900); // sample from protocol.test, 1900 bytes
  const packetCount = Math.ceil(1900 / B.RS_DATA); // 3
  const overhead = B.estimateOverhead(packetCount);
  assert.ok(wire > 1900 && wire === 1900 + overhead + (packetCount * B.RS_DATA - 1900));
}

// RS overhead ratio: parity 48 over 717 data = 6.7%, plus header 22 = 9.7% total
{
  const ratio = (B.RS_BLOCK - B.RS_DATA) / B.RS_DATA;
  assert.ok(Math.abs(ratio - 0.067) < 0.01, 'RS parity overhead ~6.7%');
}

console.log('bitrate tests: PASS');
