(function () {
  const GRID = 32, INNER = 30, HEADER_BYTES = 22;
  const PAYLOAD_CELLS = INNER * INNER - HEADER_BYTES; // 878
  const FPS = 12;
  // RS constants mirrored from rs.js (keep independent to avoid load order issues)
  const RS_N = 255, RS_K = 239, RS_PARITY = 16, RS_INTERLEAVES = 3;
  const RS_DATA = RS_K * RS_INTERLEAVES;   // 717
  const RS_BLOCK = RS_N * RS_INTERLEAVES;  // 765

  function estimateEffectiveBitrate(streamLength, packetCount, repeat) {
    const totalFrames = packetCount * repeat + 6;
    const durationSec = totalFrames / FPS;
    if (durationSec === 0) return 0;
    return (streamLength * 8) / durationSec; // bps
  }

  function estimateOverhead(packetCount) {
    const perPacket = HEADER_BYTES + (RS_BLOCK - RS_DATA); // header + parity
    return packetCount * perPacket;
  }

  function estimateWireSize(streamLength) {
    const packetCount = Math.ceil(streamLength / RS_DATA);
    return streamLength + estimateOverhead(packetCount) + (packetCount * RS_DATA - streamLength); // padding + overhead
  }

  // Theoretical max throughput at given FPS and repeat without payload limit
  function maxPayloadThroughput(repeat) {
    const packetsPerSec = FPS / repeat;
    return packetsPerSec * RS_DATA; // bytes/sec
  }

  // Recommend repeat based on expected BER (heuristic)
  function recommendRepeat(ber) {
    if (ber < 0.001) return 1;
    if (ber < 0.003) return 2;
    return 3;
  }

  // Calibration table (measured via transcode.test.js simulation)
  // BER p -> byte error rate 1-(1-p)^8, need < 8/255 per block to stay within t=8
  const CALIBRATION = [
    { ber: 0.001, byteErrorRate: 0.008, expectedBytesPerBlock: 2.0, correctable: true, recommendedCRF: 28 },
    { ber: 0.002, byteErrorRate: 0.016, expectedBytesPerBlock: 4.1, correctable: true, recommendedCRF: 32 },
    { ber: 0.003, byteErrorRate: 0.024, expectedBytesPerBlock: 6.0, correctable: true, recommendedCRF: 32 },
    { ber: 0.005, byteErrorRate: 0.039, expectedBytesPerBlock: 10.0, correctable: false, recommendedCRF: null },
  ];

  globalThis.SNbitrate = {
    GRID, FPS, HEADER_BYTES, PAYLOAD_CELLS,
    RS_DATA, RS_BLOCK, RS_N, RS_K, RS_PARITY, RS_INTERLEAVES,
    estimateEffectiveBitrate,
    estimateOverhead,
    estimateWireSize,
    maxPayloadThroughput,
    recommendRepeat,
    CALIBRATION,
  };
})();
