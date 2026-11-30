# Task 04: inventory reservation

This isolated prototype evaluates account-scoped inventory reservation,
idempotency, concurrency, stock limits, gateway/application consistency, and
reset behavior. Run:

```text
node tasks/task-04-inventory-reservation/validation/run-validation.js
```

The starter, reference, private grader, and negative control are separated;
the reference should pass all six tests and the negative control should fail
the idempotency test. The gateway itself enforces atomic stock accounting, so
the concurrency test verifies the service preserves that invariant rather than
assuming a race in the mock gateway. This is a benchmark prototype,
not a production inventory system.
