const JOB_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;

class CustomerHistoryService {
  constructor({ store } = {}) { this.store = store || null; }

  save(job) {
    if (!job || typeof job !== 'object' || Array.isArray(job)) {
      throw new TypeError('A customer/job record is required.');
    }
    const jobId = this.#jobId(job.jobId);
    return this.#call('save', { ...job, jobId });
  }

  search(query = '', limit = 20) {
    if (query !== null && query !== undefined && typeof query !== 'string') {
      throw new TypeError('History search text must be a string.');
    }
    const text = String(query || '').trim().slice(0, 200);
    const numericLimit = limit == null || limit === '' ? 20 : Number(limit);
    const normalizedLimit = Number.isFinite(numericLimit)
      ? Math.max(1, Math.min(100, Math.floor(numericLimit)))
      : 20;
    return this.#call('search', text, normalizedLimit);
  }

  get(jobId) { return this.#call('get', this.#jobId(jobId)); }
  delete(jobId) { return this.#call('delete', this.#jobId(jobId)); }
  info() { return this.#call('info'); }
  listForMaintenance() { return this.#call('listForMaintenance'); }

  #jobId(value) {
    const jobId = typeof value === 'string' ? value.trim() : '';
    if (!JOB_ID_PATTERN.test(jobId)) {
      throw new TypeError('A valid customer/job ID is required.');
    }
    return jobId;
  }

  #call(method, ...args) {
    if (!this.store || typeof this.store[method] !== 'function') throw new Error(`Customer history is unavailable (${method}).`);
    return this.store[method](...args);
  }
}
module.exports = { CustomerHistoryService };
