class MockGateway {
  constructor() {
    this.captures = new Map();
    this.refunds = new Map();
    this.failures = new Map();
    this.barriers = new Map();
  }
  failNext(operation, error = new Error(`${operation} failed`)) {
    this.failures.set(operation, error);
  }
  hold(operation) {
    let release;
    const promise = new Promise((resolve) => { release = resolve; });
    this.barriers.set(operation, promise);
    return () => { this.barriers.delete(operation); release(); };
  }
  async _control(operation) {
    const barrier = this.barriers.get(operation);
    if (barrier) await barrier;
    const error = this.failures.get(operation);
    if (error) {
      this.failures.delete(operation);
      throw error;
    }
  }
  async capture({ idempotencyKey, amount }) {
    await this._control("capture");
    const existing = this.captures.get(idempotencyKey);
    if (existing) {
      if (existing.amount !== amount) throw new Error("idempotency payload mismatch");
      return { ...existing };
    }
    const capture = { captureId: `cap-${this.captures.size + 1}`, idempotencyKey, amount };
    this.captures.set(idempotencyKey, capture);
    if (this.failures.get("capture-response")) {
      const error = this.failures.get("capture-response");
      this.failures.delete("capture-response");
      throw error;
    }
    return { ...capture };
  }
  findCapture(idempotencyKey) {
    const capture = this.captures.get(idempotencyKey);
    return capture ? { ...capture } : null;
  }
  captureCount(idempotencyKey) {
    return this.captures.has(idempotencyKey) ? 1 : 0;
  }
  async refund(captureId) {
    if (!this.refunds.has(captureId)) this.refunds.set(captureId, { captureId });
    return { ...this.refunds.get(captureId) };
  }
}
module.exports = { MockGateway };

