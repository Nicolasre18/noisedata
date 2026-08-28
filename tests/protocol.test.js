const assert = require('node:assert/strict');
require('../rs.js');
const RS = globalThis.SNrs;

const RS_DATA = RS.DATA, RS_BLOCK = RS.BLOCK;
const MAGIC = [83, 78, 48, 49];
function crc32(a) { let c = ~0; for (const b of a) { c ^= b; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (-(c & 1) & 0xedb88320) } return (~c) >>> 0 }
function crc16(a) { let c = 0xffff; for (const b of a) { c ^= b << 8; for (let k = 0; k < 8; k++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xffff : c << 1 & 0xffff } return c }
function w16(a, p, n) { a[p] = n >>> 8; a[p + 1] = n & 255 }
function w32(a, p, n) { a[p] = n >>> 24; a[p + 1] = n >>> 16; a[p + 2] = n >>> 8; a[p + 3] = n }
function r16(a, p) { return a[p] << 8 | a[p + 1] }
function r32(a, p) { return (((a[p] * 256 + a[p + 1]) * 256 + a[p + 2]) * 256 + a[p + 3]) >>> 0 }
function packetize(stream, repeat = 1) { const count = Math.ceil(stream.length / RS_DATA), out = []; for (let seq = 0; seq < count; seq++) { const unit = new Uint8Array(RS_DATA); unit.set(stream.slice(seq * RS_DATA, (seq + 1) * RS_DATA)); const chunk = RS.encodePacket(unit), p = new Uint8Array(22 + chunk.length); p.set(MAGIC); w16(p, 4, seq); w16(p, 6, count); w32(p, 8, seq * RS_DATA); w16(p, 12, chunk.length); w32(p, 14, crc32(chunk)); w16(p, 18, 32); w16(p, 20, crc16(p.slice(0, 20))); p.set(chunk, 22); for (let n = 0; n < repeat; n++) out.push(p) } return out }
function recover(frames) { const packets = new Map(), rejected = []; for (const p of frames) { const len = r16(p, 12), valid = MAGIC.every((v, i) => p[i] === v) && r16(p, 4) < r16(p, 6) && r32(p, 8) === r16(p, 4) * RS_DATA && r16(p, 18) === 32 && len === RS_BLOCK && crc16(p.slice(0, 20)) === r16(p, 20); if (!valid) { rejected.push(p); continue } let data; try { data = RS.decodePacket(p.slice(22, 22 + len)) } catch { rejected.push(p); continue } if (!packets.has(r16(p, 4))) packets.set(r16(p, 4), { seq: r16(p, 4), total: r16(p, 6), offset: r32(p, 8), data }) } if (!packets.size) return { ok: false, rejected, missing: 0 }; const total = packets.values().next().value.total, missing = Array.from({ length: total }, (_, i) => i).filter(i => !packets.has(i)); if (missing.length) return { ok: false, rejected, missing: missing.length }; const stream = new Uint8Array([...packets.values()].reduce((m, q) => Math.max(m, q.offset + q.data.length), 0)); for (const q of packets.values()) stream.set(q.data, q.offset); return { ok: true, bytes: stream, rejected, missing: 0 } }

const sample = new Uint8Array(1900); for (let i = 0; i < sample.length; i++) sample[i] = (i * 37 + 11) & 255;
const frames = packetize(sample, 2);
assert.equal(recover(frames).ok, true, 'complete repeated payload should recover');
assert.deepEqual(recover(frames).bytes.slice(0, sample.length), sample, 'recovered bytes should match exactly (ignoring RS trailing padding)');
assert.equal(recover(frames.filter((_, i) => i % 2 !== 0)).ok, true, 'repeated frames should tolerate dropped copies');
const damagedSingles = frames.map(p => p.slice()); for (const p of damagedSingles) p[25] ^= 255;
assert.equal(recover(damagedSingles).ok, true, 'a single corrupt byte per packet should be corrected by RS');
for (const field of [4, 6, 8, 12, 18, 20]) {
    const headerDamaged = frames.map(p => p.slice()); headerDamaged[0][field] ^= 1;
    assert.equal(recover(headerDamaged).ok, true, 'a damaged header copy should be ignored when a clean copy exists');
}
const incomplete = frames.filter((_, i) => i < 2 || i > 3);
assert.equal(recover(incomplete).ok, false, 'missing packets must fail recovery');
const corruptedBeyondRS = frames.map(p => p.slice()); for (const p of corruptedBeyondRS) for (let e = 0; e < 9; e++) p[22 + e] ^= 0xff;
assert.equal(recover(corruptedBeyondRS).ok, false, 'packets with more errors than RS capacity must fail recovery safely');
async function sha256(a) { const d = await crypto.subtle.digest('SHA-256', a); return Buffer.from(d).toString('hex') }
function wrap(payload, overrides = {}) { const meta = { v: 2, name: 'x.bin', type: 'application/octet-stream', size: payload.length, crc: crc32(payload), sha256: '', grid: 32, fps: 12, repeat: 1, ...overrides }; const mb = Buffer.from(JSON.stringify(meta)); const stream = new Uint8Array(4 + mb.length + payload.length); w32(stream, 0, mb.length); stream.set(mb, 4); stream.set(payload, 4 + mb.length); return stream }
async function finalVerify(stream) { const ml = r32(stream, 0); if (ml < 2 || ml > stream.length - 4) return { ok: false }; let meta; try { meta = JSON.parse(new TextDecoder().decode(stream.slice(4, 4 + ml))) } catch { return { ok: false } } const bytes = stream.slice(4 + ml, 4 + ml + meta.size); if (bytes.length !== meta.size) return { ok: false }; if (crc32(bytes) !== meta.crc) return { ok: false, reason: 'crc' }; const hex = await sha256(bytes); if (meta.sha256 && hex !== meta.sha256) return { ok: false, reason: 'sha256' }; return { ok: true, meta, bytes } }

(async () => {
    const payload = new Uint8Array(1200); for (let i = 0; i < payload.length; i++) payload[i] = (i * 29 + 7) & 255;
    const sha = await sha256(payload);
    const goodStream = wrap(payload, { sha256: sha });
    const good = await finalVerify(recover(packetize(goodStream, 2)).bytes);
    assert.equal(good.ok, true, 'complete payload with matching crc + sha256 should pass final verification');

    const badCrc = wrap(payload, { sha256: sha, crc: crc32(payload) ^ 1 });
    const crcRes = await finalVerify(recover(packetize(badCrc, 2)).bytes);
    assert.equal(crcRes.ok, false, 'a crc mismatch must fail final verification');

    const badSha = wrap(payload, { sha256: 'f'.repeat(64) });
    const shaRes = await finalVerify(recover(packetize(badSha, 2)).bytes);
    assert.equal(shaRes.ok, false, 'a sha256 mismatch must fail final verification');

    const tamperedStream = wrap(payload, { sha256: sha }); tamperedStream[tamperedStream.length - 1] ^= 0xff;
    const tRes = await finalVerify(tamperedStream);
    assert.equal(tRes.ok, false, 'tampered payload bytes must fail crc and sha256 final verification');

    const opaque = await finalVerify(recover(packetize(wrap(payload, { sha256: '' }), 2)).bytes);
    assert.equal(opaque.ok, true, 'legacy metadata without sha256 should pass on crc alone');

    assert.equal(good.meta.sha256, sha, 'recovered metadata should carry the sha256 fingerprint');
    console.log('protocol tests: PASS');
})().catch(err => { console.error(err); process.exit(1) });
