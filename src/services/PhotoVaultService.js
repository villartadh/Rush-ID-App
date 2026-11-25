const JOB_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const ASSET_KINDS = new Set(['source', 'processed']);

class PhotoVaultService {
  constructor({ store } = {}) { this.store = store || null; }

  available() { return this.#call('available'); }

  save(jobId, kind, data) {
    const id = this.#jobId(jobId);
    const assetKind = this.#kind(kind);
    if (!Buffer.isBuffer(data) || data.length === 0) {
      throw new TypeError('A non-empty photo asset buffer is required.');
    }
    return this.#call('save', id, assetKind, data);
  }

  read(jobId, kind) {
    return this.#call('read', this.#jobId(jobId), this.#kind(kind));
  }

  delete(jobId) { return this.#call('delete', this.#jobId(jobId)); }

  info(jobId) {
    return this.#call('info', jobId == null || jobId === '' ? undefined : this.#jobId(jobId));
  }

  #jobId(value) {
    const id = typeof value === 'string' ? value.trim() : '';
    if (!JOB_ID_PATTERN.test(id)) throw new TypeError('A valid customer/job ID is required.');
    return id;
  }

  #kind(value) {
    if (!ASSET_KINDS.has(value)) throw new TypeError('Photo asset kind must be source or processed.');
    return value;
  }

  #call(method, ...args) {
    if (!this.store || typeof this.store[method] !== 'function') throw new Error(`Photo vault is unavailable (${method}).`);
    return this.store[method](...args);
  }
}
module.exports = { PhotoVaultService };
