class MockPaymentGateway {
  constructor({ delayMs = 0, lostResponseAttemptIds = [] } = {}) {
    this.delayMs = delayMs;
    this.lostResponseAttemptIds = new Set(lostResponseAttemptIds);
    this.charges = [];
    this.nextCaptureId = 1;
    this.captureBarriers = [];
  }

  blockNextCaptures(count = 1) {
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
    this.captureBarriers.push(barrier);
    return {
      waitUntilBlocked,
      release: () => barrier.release()
    };
  }

  async capture({ paymentId, orderId, amount, attemptId }) {
    const barrier = this.captureBarriers[0];
    if (barrier) {
      barrier.started += 1;
      if (barrier.started === barrier.count) {
        barrier.resolveStarted();
      }
      if (barrier.started >= barrier.count) {
        this.captureBarriers.shift();
        await barrier.releasePromise;
      }
    }

    if (this.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    } else {
      await Promise.resolve();
    }

    const charge = {
      captureId: `CAPTURE-${this.nextCaptureId++}`,
      paymentId,
      orderId,
      amount,
      attemptId,
      status: "captured"
    };
    this.charges.push(charge);

    if (this.lostResponseAttemptIds.has(attemptId)) {
      const error = new Error(`Response lost for ${attemptId}`);
      error.code = "RESPONSE_LOST";
      throw error;
    }

    return { ...charge };
  }

  getCharges() {
    return this.charges.map((charge) => ({ ...charge }));
  }

  findCaptures(paymentId) {
    return this.getCharges().filter((charge) => charge.paymentId === paymentId);
  }
}

module.exports = { MockPaymentGateway };
