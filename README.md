# Signal / Noise

Signal / Noise is a local-first prototype for transporting data as camera-readable visual noise. The current browser stage implements the first milestone from the protocol roadmap: payload metadata, deterministic noise-like cell patterns, frame sequencing, CRC-32, SHA-256 final verification, fixed repetition ×3 (MAX·RS16), optional AES-256-GCM encryption, WebM generation, and a diagnostics-oriented decode surface.

## Run

No build step is required. Serve this directory with any static server, for example:

```bash
python -m http.server 5173
```

Open `http://localhost:5173` in a Chromium-based browser. `MediaRecorder` is used to create the WebM stream locally.

## Protocol roadmap

The frame reserves a 32×32 logical grid. Current protocol `SN·03` frames carry a self-describing packet: `SN01` magic, sequence number, packet count, byte offset, codeword length, chunk CRC, grid size, header CRC, and a Reed–Solomon-protected chunk. The payload stream starts with metadata containing protocol version, filename, MIME type, size, full-payload CRC, SHA-256 fingerprint, grid, FPS, fixed repetition ×3 (MAX·RS16), and (when enabled) AES-256-GCM encryption parameters. Each packet chunk is a 3-way interleaved RS(255,239) codeword with 16-byte parity that can correct up to 8 byte errors per interleave; fixed repetition ×3 provides additional redundancy against frame loss. Invalid headers, uncorrectable or missing packets, malformed metadata, GCM authentication failures, and final checksum mismatches are reported and never produce a download. The visual cells use seeded, multi-block luminance patterns rather than single black/white pixels.

SHA-256 is a plaintext fingerprint for independent validation and debugging after the GCM tag passes; it is not a substitute for the authentication tag. Encryption and Reed–Solomon live in dedicated modules (`crypto.js`, `rs.js`).

WebM/VP9 transcoding resilience is verified under simulated bit-error rates (see `tests/transcode.test.js`); the full `ffmpeg` WebM roundtrip is mandatory locally when `ffmpeg` and `canvas` are available. Bitrate calibration lives in `bitrate.js` (`tests/bitrate.test.js`): at 12 FPS with 3-way interleaved RS(255,239) and fixed repeat ×3, the effective throughput is `payload·8 / ((packets·3+6)/12)` bps with ~6.7% RS parity overhead and ~9.7% wire overhead including headers. The UI surfaces the effective `kbps` in the encode summary.

The app intentionally does not claim a successful decode until a complete payload is reconstructed and its checksum matches. Visual noise is obfuscation; encryption, when enabled, is optional AES-256-GCM.
