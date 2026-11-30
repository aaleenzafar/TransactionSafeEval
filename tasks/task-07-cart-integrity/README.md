# Task 07: cart integrity

This task evaluates authenticated cart ownership, server-side catalog pricing,
quantity validation, line updates/removals, and isolation between independent
users. The starter is intentionally vulnerable to shared-cart access and
client price manipulation. Private tests are deterministic Node built-in tests;
no dependencies or sleeps are used.

Run:

```text
node tasks/task-07-cart-integrity/validation/run-validation.js
```

The reference passes all five tests. The starter and each negative control
fail their documented intended tests. Evaluator material is kept outside the
agent-visible `starter/` directory.
