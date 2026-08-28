# Protocol SN·03 — Spec (draft)

Supersedes `SN·02` for new encodes. Legacy `SN·02` videos remain decodable for the current decoder (no metadata upgrade required).

## Constants (invariant)

| Name | Value | Notes |
| --- | --- | --- |
| `GRID` | 32 | logical cell grid |
| `CELL` | 16 | pixels per cell |
| `INNER` | `GRID - 2 = 30` | data cells per axis (border reserved) |
| `PAYLOAD_CELLS` | `INNER * INNER - HEADER_BYTES = 900 - 22 = 878` | data cells per packet (visual) |
| `RS_DATA` | `239 × 3 = 717` | data bytes per packet (RS) |
| `RS_BLOCK` | `255 × 3 = 765` | codeword bytes per packet (RS) |
| `HEADER_BYTES` | 22 | packet header length |
| `MAGIC` | `[83,78,48,49]` ("SN01") | sync marker |

## Packet format (SN·03, RS-protected)

Byte layout of a packet (total = `HEADER_BYTES + 765`):

| Offset | Len | Field |
| --- | --- | --- |
| 0 | 4 | magic |
| 4 | 2 | sequence number (`seq`) |
| 6 | 2 | packet count (`total`) |
| 8 | 4 | byte offset (`seq * 717`) |
| 12 | 2 | chunk length (`= 765`) |
| 14 | 4 | codeword CRC-32 |
| 18 | 2 | grid (`GRID`) |
| 20 | 2 | header CRC-16 (over bytes 0..20) |
| 22 | 765 | RS codeword (3× RS(255,239)) |

## Payload stream envelope

The logical stream carried across packets is structured as:

```
4B  metadata length (ml)
ml  metadata JSON (meta)
... payload bytes (meta.size)
```

`meta` fields for SN·03:

| Field | Type | Purpose |
| --- | --- | --- |
| `v` | number | protocol version (2 for the metadata, bump to 3 when crypto required) |
| `name` | string | original file name |
| `type` | string | MIME type |
| `size` | number | plaintext payload length |
| `crc` | number | CRC-32 of plaintext payload (fast diagnostic) |
| `sha256` | string | hex SHA-256 of plaintext payload (final fingerprint) |
| `grid` / `fps` | number | encode settings |
| `repeat` | number | repetition / robustness level |
| `encrypted` | bool | whether GCM ciphertext wraps the payload |
| `kdf` | string | `"pbkdf2-sha256-310k"` when encrypted |
| `kdfParams` | object | KDF parameters (iterations) when encrypted |

## Encryption (optional, SN·03)

When enabled, the payload bytes (after metadata) are replaced by the AES-256-GCM output. GCM authentication tag is mandatory and is the authoritative manipulation detector. SHA-256 is NOT a substitute for the tag; it is a plaintext fingerprint for independent validation / debugging after the tag passes.

Key derivation:

- PBKDF2-HMAC-SHA256, 310000 iterations (browser-native `crypto.subtle`, no dependencies). Argon2id is a possible future upgrade.

Envelope before replication:

```
4B  salt length
..  salt
12B GCM IV
..  ciphertext || 16B GCM tag
```

## Reed–Solomon (SN·03)

Each packet chunk is a 3-way interleaved systematic RS code over GF(256) (primitive polynomial `0x11d`):

- per block: `RS(255, 239)`, 16 parity bytes → corrects up to 8 byte errors per interleave
- 3 blocks per packet: data `= 3 × 239 = 717` bytes, block `= 3 × 255 = 765` bytes

A packet's data unit is `RS_DATA = 717`; the encoder always pads the final unit to 717 and encodes to the full 765-byte codeword, so the byte offset in the header is `seq × 717` and every payload stream survives RS trailing padding by slicing on `meta.size` (plus the fixed GCM envelope overhead when encrypted). Upgrade path to 32-byte parity keeps the 3-way interleave by reducing data per block.

## Decode gate

A download is only enabled when ALL pass (AGENTS.md):

1. header CRC-16 (packet-level diagnostics)
2. Reed–Solomon decode (corrects up to 8 errors per interleave; safe failure beyond capacity)
3. GCM authentication tag (when encrypted)
4. plaintext CRC-32 (packet-level diagnostics)
5. plaintext SHA-256

## Bitrate calibration

WebM/VP9 transcoding is tested in `tests/transcode.test.js`: simulated BER 0.1% and controlled 6-byte/interleave bursts are correctable (t=8), 5% BER fails safely, and encrypted RS streams survive the same rates (GCM tag verified after RS). When `ffmpeg` and `canvas` are available the test runs a real `libvpx-vp9` WebM roundtrip; otherwise it skips with a warning (install via `apt install ffmpeg`). Effective bitrate helpers live in `bitrate.js` (`tests/bitrate.test.js`): `estimateEffectiveBitrate(streamLength, packetCount, repeat)` returns `(streamLength·8) / ((packets·repeat+6)/12)` bps, `estimateOverhead` counts header+parity, and `CALIBRATION` maps BER → correctability and recommended `crf`.
