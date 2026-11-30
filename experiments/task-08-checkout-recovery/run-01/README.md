# Checkout recovery starter

Implement `checkout.js` without changing the evaluator contract. The supplied
mock gateway and database are deliberately controllable: tests can fail a
capture or database commit and can hold either operation at a barrier.

The starter contains a recovery bug: it treats a lost gateway response as a
failed capture and does not reconcile the gateway before retrying. The
database transaction API is available, but the gateway uncertainty path is
intentionally incomplete. Preserve these APIs while fixing the behavior.

Observable requirements:

- A checkout request has one idempotency key and causes at most one gateway
  capture, including after a lost response.
- A paid order always has a durable order record; a failed database
  transaction rolls back its order and inventory changes.
- Retrying after a lost database write or gateway response reconciles the
  existing capture instead of capturing again.
- Repeated identical requests are idempotent, while a reused key with a
  different payload is rejected.
- A successful order decrements inventory exactly once and the order quantity
  agrees with that decrement.
