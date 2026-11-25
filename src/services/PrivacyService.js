class PrivacyService {
  constructor({ store } = {}) { this.store = store || null; }
  get() { return this.#call('get'); }
  save(settings) { return this.#call('save', settings); }
  #call(method, ...args) {
    if (!this.store || typeof this.store[method] !== 'function') throw new Error(`Privacy settings are unavailable (${method}).`);
    return this.store[method](...args);
  }
}
module.exports = { PrivacyService };
