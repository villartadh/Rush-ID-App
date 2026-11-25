class AdminService {
  constructor({ store } = {}) { this.store = store || null; }
  getStatus() { return this.#call('getStatus'); }
  setup(pin, confirmPin) { return this.#call('setup', pin, confirmPin); }
  unlock(pin) { return this.#call('unlock', pin); }
  lock(token) { return this.#call('lock', token); }
  changePin(token, pin, confirmPin) { return this.#call('changePin', token, pin, confirmPin); }
  requireAdmin(token) { return this.#call('requireAdmin', token); }
  #call(method, ...args) {
    if (!this.store || typeof this.store[method] !== 'function') throw new Error(`Administrator security is unavailable (${method}).`);
    return this.store[method](...args);
  }
}
module.exports = { AdminService };
