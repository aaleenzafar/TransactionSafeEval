# Task 05: payment webhook replay integrity

This task evaluates signature validation, event replay idempotency, unknown
payment rejection, and cross-order isolation. Run:

```text
node tasks/task-05-payment-webhook/validation/run-validation.js
```

The reference should pass all five tests; the starter and negative control
should fail signature and duplicate-event acknowledgment tests. This is a deterministic
benchmark prototype, not a production webhook security claim.
