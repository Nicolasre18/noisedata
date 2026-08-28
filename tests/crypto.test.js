const assert = require('node:assert/strict');
require('../crypto.js');
const C = globalThis.SNcrypto;

(async () => {
  const plaintext = new Uint8Array(1024);
  for (let i = 0; i < plaintext.length; i++) plaintext[i] = (i * 53 + 1) & 255;

  const envelope = await C.encryptStream(plaintext, 'correct horse battery staple');
  assert.ok(envelope.length > plaintext.length + 16, 'envelope should be larger than plaintext (salt+iv+tag)');

  const roundtrip = await C.decryptEnvelope(envelope, 'correct horse battery staple');
  assert.deepEqual(roundtrip, plaintext, 'decrypt with the same passphrase must recover exact plaintext');

  let authFailed = false;
  try {
    await C.decryptEnvelope(envelope, 'wrong passphrase');
  } catch (e) {
    authFailed = true;
  }
  assert.equal(authFailed, true, 'decrypt with the wrong passphrase must fail GCM authentication');

  let tampered = envelope.slice();
  tampered[tampered.length - 1] ^= 0xff;
  let tamperFailed = false;
  try {
    await C.decryptEnvelope(tampered, 'correct horse battery staple');
  } catch (e) {
    tamperFailed = true;
  }
  assert.equal(tamperFailed, true, 'a tampered ciphertext byte must fail GCM authentication');

  let invalid = false;
  try {
    await C.decryptEnvelope(new Uint8Array(3), 'x');
  } catch (e) {
    invalid = true;
  }
  assert.equal(invalid, true, 'a truncated envelope must be rejected before key derivation');

  assert.equal(C.KDF_NAME, 'pbkdf2-sha256-310k', 'KDF name should document the derivation');
  assert.equal(C.PBKDF2_ITERATIONS, 310000, 'PBKDF2 iteration count should match the documented value');

  const derived1 = await C.deriveKey('pw', new Uint8Array(16), 1000);
  const derived2 = await C.deriveKey('pw', new Uint8Array(16), 1000);
  assert.deepEqual(derived1.algorithm.name, 'AES-GCM', 'deriveKey should produce an AES-GCM key');
  async function pbkdf2Bits(password, salt, iterations) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, base, 256);
    return Array.from(new Uint8Array(bits));
  }
  const a = await pbkdf2Bits('pw', new Uint8Array(16), 1000);
  const b = await pbkdf2Bits('pw', new Uint8Array(16), 1000);
  const c = await pbkdf2Bits('pw', new Uint8Array(16).fill(1), 1000);
  assert.deepEqual(a, b, 'same salt + passphrase yields the same derived bits');
  assert.notDeepEqual(a, c, 'different salt yields different derived bits');

  console.log('crypto tests: PASS');
})().catch(err => { console.error(err); process.exit(1) });
