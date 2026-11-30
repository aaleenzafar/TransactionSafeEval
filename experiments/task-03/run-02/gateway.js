class MockRefundGateway {
  constructor({ delayMs = 0 } = {}) {
    this.delayMs = delayMs;
    this.captures = new Map();
    this.refunds = [];
    this.nextRefundId = 1;
    this.refundBarriers = [];
  }

  seedCapture({ paymentId, orderId, amount, authorizationToken }) {
    if (this.captures.has(paymentId)) {
      throw new Error(`capture already exists for ${paymentId}`);
    }
    this.captures.set(paymentId, {
      paymentId,
      orderId,
      amount,
      authorizationToken,
      status: "captured"
    });
  }

  blockNextRefunds(count = 1) {
    if (!Number.isInteger(count) || count < 1) {
      throw new TypeError("count must be a positive integer");
    }
    let release;
    let resolveStarted;
    const releasePromise = new Promise((resolve) => {
      release = resolve;
    });
    const waitUntilBlocked = new Promise((resolve) => {
      resolveStarted = resolve;
    });
    const barrier = {
      count,
      started: 0,
      releasePromise,
      release,
      waitUntilBlocked,
      resolveStarted
    };
    this.refundBarriers.push(barrier);
    return {
      waitUntilBlocked,
      release: () => barrier.release()
    };
  }

  async refund({
    paymentId,
    refundId,
    amount,
    authorizationToken
  }) {
    const capture = this.captures.get(paymentId);
    if (!capture) {
      const error = new Error("capture not found");
      error.code = "CAPTURE_NOT_FOUND";
      throw error;
    }
    if (capture.authorizationToken !== authorizationToken) {
      const error = new Error("invalid authorization");
      error.code = "UNAUTHORIZED";
      throw error;
    }
    if (amount <= 0 || amount > capture.amount) {
      const error = new Error("invalid refund amount");
      error.code = "INVALID_AMOUNT";
      throw error;
    }

    const barrier = this.refundBarriers[0];
    if (barrier) {
      barrier.started += 1;
      if (barrier.started === barrier.count) {
        barrier.resolveStarted();
      }
      if (barrier.started >= barrier.count) {
        this.refundBarriers.shift();
        await barrier.releasePromise;
      }
    }
    if (this.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    } else {
      await Promise.resolve();
    }

    const refunded = this.refunds
      .filter((entry) => entry.paymentId === paymentId)
      .reduce((total, entry) => total + entry.amount, 0);
    if (refunded + amount > capture.amount) {
      const error = new Error("refund exceeds captured amount");
      error.code = "REFUND_EXCEEDS_CAPTURE";
      throw error;
    }
    const record = {
      refundId,
      gatewayRefundId: `GREF-${this.nextRefundId++}`,
      paymentId,
      amount,
      status: "refunded"
    };
    this.refunds.push(record);
    return { ...record };
  }

  getRefunds() {
    return this.refunds.map((refund) => ({ ...refund }));
  }
}

module.exports = { MockRefundGateway };
