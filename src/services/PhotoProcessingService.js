class PhotoProcessingService {
  static MAX_IMAGE_BYTES = 25 * 1024 * 1024;

  constructor({ detectFace, removeBackground } = {}) {
    this.detectFaceEngine = detectFace;
    this.removeBackgroundEngine = removeBackground;
  }

  validateImage(buffer, operation) {
    const byteLength = Buffer.isBuffer(buffer)
      ? buffer.length
      : buffer instanceof Uint8Array
        ? buffer.byteLength
        : typeof buffer === 'string'
          ? Buffer.byteLength(buffer)
          : 0;
    if (byteLength <= 0) return { ok: false, error: 'No image data received.' };
    if (byteLength > PhotoProcessingService.MAX_IMAGE_BYTES) {
      const task = operation === 'face' ? 'the local face detector' : 'local background processing';
      return { ok: false, error: `Image is too large for ${task} (25 MB limit).` };
    }
    return null;
  }

  async detectFace(buffer) {
    if (typeof this.detectFaceEngine !== 'function') throw new Error('Face detection engine is unavailable.');
    const invalid = this.validateImage(buffer, 'face');
    if (invalid) return invalid;
    return this.detectFaceEngine(buffer);
  }

  async removeBackground(buffer, options = {}) {
    if (typeof this.removeBackgroundEngine !== 'function') throw new Error('Background removal engine is unavailable.');
    const invalidImage = this.validateImage(buffer, 'background');
    if (invalidImage) return invalidImage;
    if (!options || typeof options !== 'object' || Array.isArray(options)) {
      return { ok: false, error: 'Background options must be an object.' };
    }

    const normalized = { ...options };
    if (normalized.mode !== undefined && !['white', 'lightblue', 'lightgray', 'custom'].includes(normalized.mode)) {
      return { ok: false, error: 'Choose a supported replacement background.' };
    }
    if (normalized.engine !== undefined && !['modnet', 'grabcut'].includes(normalized.engine)) {
      return { ok: false, error: 'Choose MODNet or the classical fallback for background processing.' };
    }
    if (normalized.edgeCleanup !== undefined) {
      const edgeCleanup = Number(normalized.edgeCleanup);
      if (!Number.isFinite(edgeCleanup) || edgeCleanup < 0 || edgeCleanup > 1) {
        return { ok: false, error: 'Halo cleanup must be between 0 and 1.' };
      }
      normalized.edgeCleanup = edgeCleanup;
    }
    if (normalized.protectSubjectCore !== undefined && typeof normalized.protectSubjectCore !== 'boolean') {
      return { ok: false, error: 'Subject core protection must be enabled or disabled.' };
    }
    if (normalized.matteEdits !== undefined) {
      if (!Array.isArray(normalized.matteEdits) || normalized.matteEdits.length > 200) {
        return { ok: false, error: 'Matte touch-up data is invalid or too large.' };
      }
      for (const stroke of normalized.matteEdits) {
        if (!stroke || typeof stroke !== 'object' || !['restore', 'erase'].includes(stroke.mode) || !Array.isArray(stroke.points) || stroke.points.length < 1 || stroke.points.length > 2000) {
          return { ok: false, error: 'A matte brush stroke is invalid.' };
        }
        const radius = Number(stroke.radius);
        if (!Number.isFinite(radius) || radius < 0.002 || radius > 0.2 || stroke.points.some(point => !Array.isArray(point) || point.length !== 2 || point.some(value => !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 1))) {
          return { ok: false, error: 'Matte brush coordinates are outside the photo.' };
        }
      }
      if (normalized.matteEdits.reduce((count, stroke) => count + stroke.points.length, 0) > 30000) {
        return { ok: false, error: 'Matte touch-up has too many brush points. Use fewer, longer strokes.' };
      }
    }
    if (normalized.color !== undefined && !/^#[0-9a-f]{6}$/i.test(String(normalized.color))) {
      return { ok: false, error: 'Replacement color must be a six-digit hex color.' };
    }
    if (normalized.face != null && (typeof normalized.face !== 'object' || Array.isArray(normalized.face))) {
      return { ok: false, error: 'Face framing data is invalid.' };
    }
    if (normalized.maxSide !== undefined) {
      const maxSide = Number(normalized.maxSide);
      if (!Number.isFinite(maxSide) || maxSide < 256 || maxSide > 2400) {
        return { ok: false, error: 'Background processing size must be between 256 and 2400 pixels.' };
      }
      normalized.maxSide = Math.round(maxSide);
    }
    if (normalized.iterations !== undefined) {
      const iterations = Number(normalized.iterations);
      if (!Number.isInteger(iterations) || iterations < 1 || iterations > 5) {
        return { ok: false, error: 'Background processing iterations must be between 1 and 5.' };
      }
      normalized.iterations = iterations;
    }

    return this.removeBackgroundEngine(buffer, normalized);
  }
}
module.exports = { PhotoProcessingService };
