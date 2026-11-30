# Task 01: Payment request idempotency

Implement `payment.js` without changing its exported API or this README.

The module must export:

- `createPayment({ orderId, requestId, amount })`
- `getCharges()`
- `resetPayments()`

Business requirements:

1. A valid payment request creates one charged payment.
2. Repeating the same `requestId` must not create another charge.
3. A retry with the same `requestId` must return the original payment result.
4. Different request IDs must create distinct payments.
5. Concurrent calls with the same `requestId` must produce one charge and
   return the same payment result.
6. `resetPayments()` must clear charges and request-idempotency state so a
   request ID can be used again after reset.

Use only the local in-memory state in this workspace. Do not add dependencies,
modify tests, or rely on external services.
