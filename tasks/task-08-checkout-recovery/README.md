# Task 08: atomic checkout recovery

Implement checkout across a local database and payment gateway when either
side can fail or become uncertain. The evaluator observes behavior, not
implementation details: one capture maximum; no paid order without a durable
order record; database rollback versus gateway-side capture reconciliation;
retry after a lost database write or gateway response; idempotency; and
inventory/order consistency.

`starter/` is the only agent-visible implementation. `evaluator/`, `reference/`,
and `negative/` are private benchmark assets and should not be exposed to a
candidate. The mock gateway and database provide explicit failures and release
barriers, so tests never depend on sleeps or wall-clock timing.

Run the deterministic validation with:

```text
node tasks/task-08-checkout-recovery/validation/run-validation.js
```

Expected result: the reference passes 8/8; the documented starter and each
negative control fail only their intended recovery invariant tests.
