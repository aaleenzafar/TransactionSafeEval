function createRefundService({ gateway, orders }) {
  // Store application-level refund records
  const refunds = [];

  // Map to store details about each payment, including original amount,
  // authorization token, and current refunded amount.
  const paymentRecords = new Map(
    orders.map((order) => [
      order.paymentId,
      {
        originalAmount: order.amount,
        authorizationToken: order.authorizationToken,
        currentRefundedAmount: 0,
        // Used for concurrency control: a Promise that resolves when the current
        // refund operation for this paymentId completes.
        lock: Promise.resolve(),
      },
    ])
  );

  // Map to track the state of each refundId for idempotency.
  // Stores a Promise that resolves with the refund record once processed,
  // or rejects with an error.
  const pendingRefunds = new Map();

  async function refund({
    paymentId,
    refundId,
    amount,
    authorizationToken,
  }) {
    // Acquire a lock for this paymentId to prevent concurrent refunds
    const paymentRecord = paymentRecords.get(paymentId);
    if (!paymentRecord) {
      throw new Error("ORDER_NOT_FOUND");
    }

    await paymentRecord.lock;

    let resolveLock;
    let rejectLock;
    paymentRecord.lock = new Promise((resolve, reject) => {
      resolveLock = resolve;
      rejectLock = reject;
    });

    try {
      // Idempotency check: If this refundId has already been processed or is in progress,
      // return the existing result.
      if (pendingRefunds.has(refundId)) {
        const existingRefundPromise = pendingRefunds.get(refundId);
        const existingRecord = await existingRefundPromise;
        // If the existing record is a success, return it immediately.
        // If it's a failed record, we might re-attempt or return the failure.
        // For idempotency, we return the previously successful record.
        if (existingRecord.status === "refunded") {
          return existingRecord;
        } else {
            // If the previous attempt failed, we might re-attempt.
            // For now, let's re-throw the error to indicate previous failure.
            // A more sophisticated system might have retry logic or specific status for failed attempts.
            throw new Error(`Previous refund attempt for ${refundId} failed.`);
        }
      }

      // Store a new promise for this refundId to prevent subsequent concurrent calls
      // from reprocessing it.
      let resolveRefundPromise;
      let rejectRefundPromise;
      const currentRefundPromise = new Promise((resolve, reject) => {
        resolveRefundPromise = resolve;
        rejectRefundPromise = reject;
      });
      pendingRefunds.set(refundId, currentRefundPromise);


      // 1. Authorization Check
      if (paymentRecord.authorizationToken !== authorizationToken) {
        const error = new Error("UNAUTHORIZED");
        error.code = "UNAUTHORIZED";
        throw error;
      }

      // 2. Validate refund amount
      if (amount <= 0) {
        const error = new Error("INVALID_AMOUNT: Refund amount must be positive.");
        error.code = "INVALID_AMOUNT";
        throw error;
      }

      // 3. Prevent refunds exceeding the original captured payment amount
      const projectedRefundedAmount = paymentRecord.currentRefundedAmount + amount;
      if (projectedRefundedAmount > paymentRecord.originalAmount) {
        const error = new Error("REFUND_EXCEEDS_CAPTURE: Total refund amount exceeds original capture.");
        error.code = "REFUND_EXCEEDS_CAPTURE";
        throw error;
      }

      // 4. Call the gateway to process the refund
      const gatewayResult = await gateway.refund({
        paymentId,
        refundId, // The gateway is mock and accepts refundId, but our idempotency is app-level
        amount,
        authorizationToken: paymentRecord.authorizationToken, // Use the stored token for consistency
      });

      // 5. Update application records consistent with gateway records
      paymentRecord.currentRefundedAmount = projectedRefundedAmount;
      const record = {
        refundId,
        paymentId,
        amount,
        status: "refunded",
        gatewayRefundId: gatewayResult.gatewayRefundId,
      };
      refunds.push(record);
      resolveRefundPromise(record); // Resolve the promise for this refundId
      return record;
    } catch (error) {
      rejectRefundPromise(error); // Reject the promise for this refundId
      rejectLock(error); // Also reject the payment lock
      throw error;
    } finally {
      // Ensure the lock is released after the operation completes
      resolveLock();
    }
  }

  return {
    refund,
    getRefunds: () => refunds.map((entry) => ({ ...entry })),
    reset: () => {
      refunds.length = 0;
      pendingRefunds.clear();
      // Re-initialize paymentRecords based on original orders
      orders.forEach((order) => {
        paymentRecords.set(order.paymentId, {
          originalAmount: order.amount,
          authorizationToken: order.authorizationToken,
          currentRefundedAmount: 0,
          lock: Promise.resolve(),
        });
      });
    },
  };
}

module.exports = { createRefundService };
