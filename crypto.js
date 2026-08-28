(function () {
  const encoder = new TextEncoder();
  const wc = globalThis.crypto;

  const KDF_NAME = 'pbkdf2-sha256-310k';
  const PBKDF2_ITERATIONS = 310000;
  const KEY_ALGO = { name: 'AES-GCM' };
  const KEY_LEN = 256;
  const IV_LEN = 12;
  const TAG_LEN = 128;
  const SALT_LEN = 16;
  const ENVELOPE_OVERHEAD = 4 + SALT_LEN + IV_LEN + (TAG_LEN / 8);

  function w32(a, p, n) { a[p] = n >>> 24; a[p + 1] = n >>> 16; a[p + 2] = n >>> 8; a[p + 3] = n; }

  async function deriveKey(password, salt, iterations = PBKDF2_ITERATIONS) {
    const base = await wc.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
    return wc.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
      base,
      { name: KEY_ALGO.name, length: KEY_LEN },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptStream(stream, password, iterations = PBKDF2_ITERATIONS) {
    const salt = wc.getRandomValues(new Uint8Array(SALT_LEN));
    const iv = wc.getRandomValues(new Uint8Array(IV_LEN));
    const key = await deriveKey(password, salt, iterations);
    const ciphertext = await wc.subtle.encrypt({ name: KEY_ALGO.name, iv, tagLength: TAG_LEN }, key, stream);
    const envelope = new Uint8Array(4 + salt.length + iv.length + ciphertext.byteLength);
    w32(envelope, 0, salt.length);
    envelope.set(salt, 4);
    envelope.set(iv, 4 + salt.length);
    envelope.set(new Uint8Array(ciphertext), 4 + salt.length + iv.length);
    return envelope;
  }

  async function decryptEnvelope(envelope, password, iterations = PBKDF2_ITERATIONS) {
    const saltLen = (envelope[0] * 256 + envelope[1]) * 256 + (envelope[2] * 256 + envelope[3]);
    if (saltLen < 8 || saltLen > 64 || envelope.length < 4 + saltLen + IV_LEN + 16) {
      throw new Error('invalid ciphertext envelope');
    }
    const salt = envelope.slice(4, 4 + saltLen);
    const iv = envelope.slice(4 + saltLen, 4 + saltLen + IV_LEN);
    const ciphertext = envelope.slice(4 + saltLen + IV_LEN);
    const key = await deriveKey(password, salt, iterations);
    return new Uint8Array(
      await wc.subtle.decrypt({ name: KEY_ALGO.name, iv, tagLength: TAG_LEN }, key, ciphertext)
    );
  }

  globalThis.SNcrypto = {
    encryptStream,
    decryptEnvelope,
    deriveKey,
    PBKDF2_ITERATIONS,
    KDF_NAME,
    ENVELOPE_OVERHEAD,
  };
})();
