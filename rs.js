(function () {
  const N = 255, K = 239, PARITY = N - K, INTERLEAVES = 3;
  const DATA = K * INTERLEAVES;        // 717
  const BLOCK = N * INTERLEAVES;       // 765

  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  (function initTables() {
    let x = 1;
    for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  const gen = (function genPoly() {
    let g = [1];
    for (let i = 0; i < PARITY; i++) {
      const root = EXP[i];
      const next = new Array(g.length + 1).fill(0);
      for (let j = 0; j < g.length; j++) {
        next[j] ^= g[j];
        next[j + 1] ^= mul(g[j], root);
      }
      g = next;
    }
    return g;
  })();

  function mul(a, b) { return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]] }
  function div(a, b) { return a === 0 ? 0 : EXP[(LOG[a] - LOG[b] + 255) % 255] }

  function encodeBlock(data) {
    const out = new Uint8Array(N);
    out.set(data.slice(0, K), 0);
    const rem = new Array(PARITY).fill(0);
    for (let i = 0; i < K; i++) {
      const factor = data[i] ^ rem[0];
      rem.shift(); rem.push(0);
      if (factor !== 0) for (let j = 0; j < PARITY; j++) rem[j] ^= mul(gen[j + 1], factor);
    }
    out.set(rem, K);
    return out;
  }

  function decodeBlock(codeword) {
    const synd = new Array(PARITY).fill(0);
    let hasError = false;
    for (let i = 0; i < PARITY; i++) {
      let r = 0;
      for (let j = 0; j < N; j++) r = mul(r, EXP[i]) ^ codeword[j];
      synd[i] = r;
      if (r !== 0) hasError = true;
    }
    if (!hasError) return codeword.slice(0, K);
    const sigma = berlekampMassey(synd);
    const L = sigma.length - 1;
    if (L > t()) throw new Error('rs: too many errors');
    const errLoc = chien(sigma);
    if (!errLoc || errLoc.length !== L) throw new Error('rs: too many errors');
    const omega = null;
    const fixed = codeword.slice();
    const values = solveForney(synd, errLoc);
    for (let k = 0; k < errLoc.length; k++) fixed[errLoc[k]] ^= values[k];
    for (let i = 0; i < PARITY; i++) {
      let r = 0;
      for (let j = 0; j < N; j++) r = mul(r, EXP[i]) ^ fixed[j];
      if (r !== 0) throw new Error('rs: correction did not converge');
    }
    return fixed.slice(0, K);
  }

  function t() { return PARITY >> 1 }

  function berlekampMassey(synd) {
    let C = [1], B = [1];
    let L = 0, m = 1, b = 1;
    for (let n = 0; n < synd.length; n++) {
      let d = synd[n];
      for (let i = 1; i <= L; i++) if (i < C.length) d ^= mul(C[i], synd[n - i]);
      if (d === 0) { m++; continue }
      const T = C.slice();
      const coef = div(d, b);
      while (C.length < B.length + m) C.push(0);
      for (let i = 0; i < B.length; i++) C[i + m] ^= mul(coef, B[i]);
      if (2 * L <= n) { L = n + 1 - L; B = T; b = d; m = 1 } else { m++ }
    }
    return C;
  }

  // locator sigma(x) has a root at x=alpha^(pos+1); find positions where sigma(alpha^e)=0 -> pos=e-1
  function chien(sigma) {
    const loc = [];
    for (let e = 0; e < N; e++) {
      const x = EXP[e % 255];
      let sum = 0;
      for (let j = sigma.length - 1; j >= 0; j--) sum = mul(sum, x) ^ sigma[j];
      if (sum === 0) loc.push((e - 1 + N) % N);
    }
    return loc;
  }

  // solve e_k from S_j = sum_k e_k * alpha^(j*(254 - loc_k)), j = 0..L-1
  function solveForney(synd, loc) {
    const L = loc.length;
    const rows = [];
    for (let j = 0; j < L; j++) {
      const row = new Array(L + 1).fill(0);
      for (let k = 0; k < L; k++) row[k] = EXP[(j * (254 - loc[k])) % 255];
      row[L] = synd[j];
      rows.push(row);
    }
    // Gaussian elimination over GF(256)
    for (let col = 0; col < L; col++) {
      let pivot = -1;
      for (let r = col; r < L; r++) if (rows[r][col] !== 0) { pivot = r; break }
      if (pivot < 0) throw new Error('rs: singular error-value system');
      [rows[col], rows[pivot]] = [rows[pivot], rows[col]];
      const inv = div(1, rows[col][col]);
      for (let c = col; c <= L; c++) rows[col][c] = mul(rows[col][c], inv);
      for (let r = 0; r < L; r++) {
        if (r === col || rows[r][col] === 0) continue;
        const f = rows[r][col];
        for (let c = col; c <= L; c++) rows[r][c] ^= mul(f, rows[col][c]);
      }
    }
    return rows.map(row => row[L]);
  }

  function encodePacket(data717) {
    const out = new Uint8Array(BLOCK);
    for (let i = 0; i < INTERLEAVES; i++) {
      const blk = encodeBlock(data717.subarray(i * K, i * K + K));
      out.set(blk, i * N);
    }
    return out;
  }

  function decodePacket(codeword765) {
    const out = new Uint8Array(DATA);
    for (let i = 0; i < INTERLEAVES; i++) {
      const blk = decodeBlock(codeword765.subarray(i * N, i * N + N));
      out.set(blk, i * K);
    }
    return out;
  }

  globalThis.SNrs = { encodePacket, decodePacket, encodeBlock, decodeBlock, N, K, PARITY, INTERLEAVES, DATA, BLOCK };
})();
