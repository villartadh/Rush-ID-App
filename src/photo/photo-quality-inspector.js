const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function percentile(sorted, ratio) {
  if (!sorted.length) return 0;
  const index = clamp((sorted.length - 1) * ratio, 0, sorted.length - 1);
  const lo = Math.floor(index), hi = Math.ceil(index);
  if (lo === hi) return sorted[lo];
  const t = index - lo;
  return sorted[lo] * (1 - t) + sorted[hi] * t;
}

function finite(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function normalizedFaceRegion(face, sourceWidth, sourceHeight, sampleWidth, sampleHeight) {
  const box = face?.box;
  if (!box || !Number.isFinite(Number(box.x)) || !Number.isFinite(Number(box.y)) || !Number.isFinite(Number(box.width)) || !Number.isFinite(Number(box.height))) {
    return {
      available: false,
      source: 'center-fallback',
      x0: Math.floor(sampleWidth * 0.20),
      y0: Math.floor(sampleHeight * 0.12),
      x1: Math.ceil(sampleWidth * 0.80),
      y1: Math.ceil(sampleHeight * 0.72)
    };
  }

  let x = Number(box.x), y = Number(box.y), width = Number(box.width), height = Number(box.height);
  const looksNormalized = Math.max(Math.abs(x), Math.abs(y), Math.abs(width), Math.abs(height)) <= 1.5;
  if (!looksNormalized) {
    x /= Math.max(1, sourceWidth);
    y /= Math.max(1, sourceHeight);
    width /= Math.max(1, sourceWidth);
    height /= Math.max(1, sourceHeight);
  }
  x = clamp(x, 0, 1); y = clamp(y, 0, 1);
  width = clamp(width, 0.01, 1 - x); height = clamp(height, 0.01, 1 - y);

  // Trim the detector box slightly so background/hairline pixels do not dominate
  // face-exposure and mixed-light measurements. The resulting region still spans
  // both cheeks and the central facial plane.
  const trimX = width * 0.08;
  const trimTop = height * 0.16;
  const trimBottom = height * 0.06;
  return {
    available: true,
    source: 'face-box',
    x0: Math.floor(clamp(x + trimX, 0, 1) * sampleWidth),
    y0: Math.floor(clamp(y + trimTop, 0, 1) * sampleHeight),
    x1: Math.ceil(clamp(x + width - trimX, 0, 1) * sampleWidth),
    y1: Math.ceil(clamp(y + height - trimBottom, 0, 1) * sampleHeight)
  };
}

function analyzeFaceRegion(sample = {}, face = null, sourceWidth = 0, sourceHeight = 0) {
  const width = Math.max(0, Math.floor(finite(sample.width)));
  const height = Math.max(0, Math.floor(finite(sample.height)));
  const data = Array.isArray(sample.data) || ArrayBuffer.isView(sample.data) ? sample.data : [];
  if (width < 3 || height < 3 || data.length < width * height * 4) {
    return { available: false, reason: 'pixel-sample-unavailable' };
  }

  const region = normalizedFaceRegion(face, sourceWidth, sourceHeight, width, height);
  const x0 = clamp(region.x0, 0, width - 1), y0 = clamp(region.y0, 0, height - 1);
  const x1 = clamp(region.x1, x0 + 1, width), y1 = clamp(region.y1, y0 + 1, height);
  const mid = Math.floor((x0 + x1) / 2);

  let count = 0, lumaSum = 0, bright235 = 0, clip247 = 0;
  const halves = [
    { count: 0, luma: 0, temp: 0 },
    { count: 0, luma: 0, temp: 0 }
  ];

  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * width + x) * 4;
      const r = finite(data[i]), g = finite(data[i + 1]), b = finite(data[i + 2]);
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      count++; lumaSum += luma;
      if (luma >= 235) bright235++;
      if (luma >= 247) clip247++;

      // Lighting balance should be driven by visible facial tones, not deep hair
      // shadows or clipped specular pixels. The normalized red-blue opponent index
      // is robust to overall exposure and makes warm-vs-cool side lighting explicit.
      if (luma >= 55 && luma <= 235) {
        const half = halves[x < mid ? 0 : 1];
        half.count++;
        half.luma += luma;
        half.temp += (r - b) / (r + b + 1);
      }
    }
  }

  // Opposing rim lights can be diluted by the whole-face mean. Sample paired
  // peripheral bands at the detector box boundary, without changing exposure
  // sampling. A strong warm/cool pair is required, not just a darker cheek.
  const edge = [{ count: 0, warm: 0, cool: 0 }, { count: 0, warm: 0, cool: 0 }];
  if (region.available) {
    const span = x1 - x0;
    const margin = Math.ceil(span * 0.18);
    const outerLeft = Math.max(0, x0 - margin), outerRight = Math.min(width, x1 + margin);
    const band = Math.max(1, Math.ceil((outerRight - outerLeft) * 0.24));
    for (let y = y0; y < y1; y++) {
      for (let side = 0; side < 2; side++) {
        const start = side === 0 ? outerLeft : Math.max(mid, outerRight - band);
        const end = side === 0 ? Math.min(mid, outerLeft + band) : outerRight;
        for (let x = start; x < end; x++) {
          const i = (y * width + x) * 4;
          const r = finite(data[i]), g = finite(data[i + 1]), b = finite(data[i + 2]);
          const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          if (luma < 55 || luma > 235) continue;
          const chroma = (r - b) / (r + b + 1);
          edge[side].count++;
          if (chroma > 0.35) edge[side].warm++;
          if (chroma < -0.15) edge[side].cool++;
        }
      }
    }
  }
  const rimAvailable = edge.every(side => side.count >= 8);
  const rimOpposition = rimAvailable ? Math.max(
    Math.min(edge[0].warm / edge[0].count, edge[1].cool / edge[1].count),
    Math.min(edge[1].warm / edge[1].count, edge[0].cool / edge[0].count)
  ) : 0;

  const left = halves[0], right = halves[1];
  const balanceAvailable = left.count >= 8 && right.count >= 8;
  const leftLuma = left.count ? left.luma / left.count : 0;
  const rightLuma = right.count ? right.luma / right.count : 0;
  const leftTemp = left.count ? left.temp / left.count : 0;
  const rightTemp = right.count ? right.temp / right.count : 0;

  return {
    available: count > 0,
    regionSource: region.source,
    meanLuma: count ? lumaSum / count : 0,
    bright235Ratio: count ? bright235 / count : 0,
    highlightClip247Ratio: count ? clip247 / count : 0,
    lightingBalanceAvailable: balanceAvailable,
    rimOppositionAvailable: rimAvailable,
    rimOpposition,
    leftMeanLuma: leftLuma,
    rightMeanLuma: rightLuma,
    lumaSideDelta: balanceAvailable ? Math.abs(leftLuma - rightLuma) : 0,
    leftTemperatureIndex: leftTemp,
    rightTemperatureIndex: rightTemp,
    temperatureSideDelta: balanceAvailable ? Math.abs(leftTemp - rightTemp) : 0,
    region: { x0, y0, x1, y1, width: x1 - x0, height: y1 - y0 }
  };
}

function analyzePixelSample(sample = {}) {
  const width = Math.max(0, Math.floor(finite(sample.width)));
  const height = Math.max(0, Math.floor(finite(sample.height)));
  const data = Array.isArray(sample.data) || ArrayBuffer.isView(sample.data) ? sample.data : [];
  if (width < 3 || height < 3 || data.length < width * height * 4) {
    return { available: false, reason: 'pixel-sample-unavailable' };
  }
  const gray = new Float64Array(width * height);
  let sum = 0, sum2 = 0, shadow = 0, highlight = 0;
  const values = new Array(width * height);
  for (let i = 0, px = 0; px < width * height; px++, i += 4) {
    const y = 0.2126 * finite(data[i]) + 0.7152 * finite(data[i + 1]) + 0.0722 * finite(data[i + 2]);
    gray[px] = y; values[px] = y; sum += y; sum2 += y * y;
    if (y <= 8) shadow++;
    if (y >= 247) highlight++;
  }
  values.sort((a, b) => a - b);
  const count = values.length;
  const mean = sum / count;
  const variance = Math.max(0, sum2 / count - mean * mean);
  let lapSum = 0, lapSum2 = 0, lapCount = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const lap = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - width] - gray[i + width];
      lapSum += lap; lapSum2 += lap * lap; lapCount++;
    }
  }
  const lapMean = lapCount ? lapSum / lapCount : 0;
  const lapVariance = lapCount ? Math.max(0, lapSum2 / lapCount - lapMean * lapMean) : 0;
  const p05 = percentile(values, 0.05), p95 = percentile(values, 0.95);
  const dynamicRange = p95 - p05;
  return {
    available: true,
    meanLuma: mean,
    contrastStdDev: Math.sqrt(variance),
    shadowClipRatio: shadow / count,
    highlightClipRatio: highlight / count,
    dynamicRange,
    p05,
    p95,
    laplacianVariance: lapVariance,
    normalizedDetail: lapVariance / Math.max(1, dynamicRange)
  };
}

function analyzePhotoQuality(input = {}, options = {}) {
  const sourceWidth = Math.max(0, Math.floor(finite(input.sourceWidth)));
  const sourceHeight = Math.max(0, Math.floor(finite(input.sourceHeight)));
  const requiredWidth = Math.max(1, Math.ceil(finite(input.requiredWidth, 600)));
  const requiredHeight = Math.max(1, Math.ceil(finite(input.requiredHeight, 600)));
  const stats = analyzePixelSample(input.sample || {});
  const face = input.faceAnalysis || null;
  const faceStats = analyzeFaceRegion(input.sample || {}, face, sourceWidth, sourceHeight);
  const framing = input.framingQuality || null;
  const rules = {
    exposureMin: finite(options.exposureMin, 55),
    exposureMax: finite(options.exposureMax, 205),
    maxClipRatio: finite(options.maxClipRatio, 0.08),
    faceExposureMax: finite(options.faceExposureMax, 190),
    maxFaceBrightRatio: finite(options.maxFaceBrightRatio, 0.18),
    maxFaceHighlightClipRatio: finite(options.maxFaceHighlightClipRatio, 0.08),
    minContrast: finite(options.minContrast, 24),
    minDynamicRange: finite(options.minDynamicRange, 85),
    minSharpness: finite(options.minSharpness, 90),
    minNormalizedDetail: finite(options.minNormalizedDetail, 2.0),
    maxLightingTemperatureDelta: finite(options.maxLightingTemperatureDelta, 0.22),
    minLightingLumaDelta: finite(options.minLightingLumaDelta, 15),
    minOpposingRimCoverage: finite(options.minOpposingRimCoverage, 0.20),
    minFaceConfidence: finite(options.minFaceConfidence, 0.65)
  };

  const resolutionOk = sourceWidth >= requiredWidth && sourceHeight >= requiredHeight;
  const globalExposureOk = stats.available && stats.meanLuma >= rules.exposureMin && stats.meanLuma <= rules.exposureMax && stats.shadowClipRatio <= rules.maxClipRatio && stats.highlightClipRatio <= rules.maxClipRatio;
  const faceExposureOk = !faceStats.available || (faceStats.meanLuma <= rules.faceExposureMax && faceStats.bright235Ratio <= rules.maxFaceBrightRatio && faceStats.highlightClip247Ratio <= rules.maxFaceHighlightClipRatio);
  const exposureOk = globalExposureOk && faceExposureOk;
  const contrastOk = stats.available && stats.contrastStdDev >= rules.minContrast && stats.dynamicRange >= rules.minDynamicRange;
  const sharpnessOk = stats.available && stats.laplacianVariance >= rules.minSharpness && stats.normalizedDetail >= rules.minNormalizedDetail;
  const wholeFaceMixed = faceStats.lightingBalanceAvailable && faceStats.temperatureSideDelta > rules.maxLightingTemperatureDelta && faceStats.lumaSideDelta > rules.minLightingLumaDelta;
  const opposingRimMixed = faceStats.rimOppositionAvailable && faceStats.rimOpposition >= rules.minOpposingRimCoverage;
  const lightingOk = !faceStats.available || !(wholeFaceMixed || opposingRimMixed);
  const faceDetected = face?.available === true;
  const faceConfidence = Number.isFinite(Number(face?.score)) ? Number(face.score) : null;
  const faceConfidenceOk = faceDetected && (faceConfidence == null || faceConfidence >= rules.minFaceConfidence);
  const eyesAvailable = !!face?.eyes;
  const framingOk = !framing || framing.status !== 'ADJUST';

  let score = 0;
  if (resolutionOk) score += 20;
  if (exposureOk) score += 20;
  if (contrastOk) score += 10;
  if (sharpnessOk) score += 20;
  if (faceConfidenceOk) score += 20;
  if (eyesAvailable) score += 10;
  if (!lightingOk) score -= 10;
  score = clamp(Math.round(score), 0, 100);

  const checks = [
    { id: 'resolution', label: 'Resolution', status: resolutionOk ? 'PASS' : 'REVIEW', detail: resolutionOk ? `${sourceWidth} × ${sourceHeight}px` : `${sourceWidth} × ${sourceHeight}px; target at least ${requiredWidth} × ${requiredHeight}px` },
    { id: 'exposure', label: 'Exposure', status: exposureOk ? 'PASS' : 'REVIEW', detail: stats.available ? (faceStats.available ? `Brightness ${stats.meanLuma.toFixed(0)}/255 · face ${faceStats.meanLuma.toFixed(0)}/255` : `Brightness ${stats.meanLuma.toFixed(0)}/255`) : 'Pixel sample unavailable' },
    { id: 'contrast', label: 'Contrast', status: contrastOk ? 'PASS' : 'REVIEW', detail: stats.available ? `Tonal range ${stats.dynamicRange.toFixed(0)}` : 'Pixel sample unavailable' },
    { id: 'sharpness', label: 'Sharpness', status: sharpnessOk ? 'PASS' : 'REVIEW', detail: stats.available ? `Local detail ${stats.laplacianVariance.toFixed(0)} · normalized ${stats.normalizedDetail.toFixed(2)}` : 'Pixel sample unavailable' },
    { id: 'lighting', label: 'Lighting balance', status: lightingOk ? 'PASS' : 'REVIEW', detail: faceStats.lightingBalanceAvailable ? `Warm/cool side delta ${faceStats.temperatureSideDelta.toFixed(2)} · brightness side delta ${faceStats.lumaSideDelta.toFixed(0)} · opposing rim coverage ${faceStats.rimOpposition.toFixed(2)}` : 'Lighting balance awaiting usable facial tones' },
    { id: 'face', label: 'Face', status: faceConfidenceOk ? 'PASS' : faceDetected ? 'REVIEW' : 'WAIT', detail: faceDetected ? (faceConfidence == null ? 'Face detected locally' : `Local confidence ${(faceConfidence * 100).toFixed(0)}%`) : 'Run local face detection' },
    { id: 'eyes', label: 'Eyes / landmarks', status: eyesAvailable ? 'PASS' : faceDetected ? 'REVIEW' : 'WAIT', detail: eyesAvailable ? 'Eye line available' : faceDetected ? 'Eye landmarks need review' : 'Waiting for face detection' }
  ];
  if (framing) checks.push({ id: 'framing', label: 'Framing readiness', status: framingOk ? 'PASS' : 'REVIEW', detail: framing.status === 'PASS' ? 'Framing quality passed' : framing.status === 'CHECK' ? 'Framing needs operator review' : 'Framing adjustment recommended' });

  const issues = [];
  if (!resolutionOk) issues.push('Resolution is below the current 300-DPI template target.');
  if (!stats.available) issues.push('Image pixels could not be sampled for local quality analysis.');
  else {
    if (!globalExposureOk) issues.push('Exposure or highlight/shadow clipping needs review.');
    if (globalExposureOk && !faceExposureOk) issues.push('Facial highlights appear overexposed; reduce frontal light or retake before printing.');
    if (!contrastOk) issues.push('The photo has limited tonal separation; review lighting and contrast.');
    if (!sharpnessOk) issues.push('The photo may be soft or blurred; inspect eyes and facial detail at 100%.');
    if (!lightingOk) issues.push('Warm/cool lighting is uneven across the face; use more neutral, balanced illumination or retake.');
  }
  if (!faceDetected) issues.push('Face analysis has not completed yet.');
  else {
    if (!faceConfidenceOk) issues.push('Face-detection confidence is lower than the preferred local threshold.');
    if (!eyesAvailable) issues.push('Eye landmarks are incomplete; verify eye visibility and head angle manually.');
  }
  if (!framingOk) issues.push('Current framing needs operator adjustment before print readiness.');

  const mandatoryReview = !resolutionOk || !stats.available || !exposureOk || !sharpnessOk || !lightingOk || !framingOk;
  const pendingFace = !faceDetected;
  const status = mandatoryReview ? 'REVIEW' : pendingFace ? 'ANALYZING' : score >= 85 && faceConfidenceOk && eyesAvailable ? 'READY' : 'REVIEW';
  const confidence = stats.available && faceDetected ? clamp(Math.round(score), 0, 100) : null;

  return {
    schemaVersion: 2,
    engine: 'local-photo-quality-inspector',
    advisoryOnly: true,
    status,
    score,
    confidence,
    checks,
    issues,
    metrics: { ...stats, face: faceStats },
    sourcePixels: { width: sourceWidth, height: sourceHeight },
    requiredPixels: { width: requiredWidth, height: requiredHeight },
    rules
  };
}

module.exports = { analyzePhotoQuality, analyzePixelSample, analyzeFaceRegion, normalizedFaceRegion };
