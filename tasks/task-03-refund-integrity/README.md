# Task 03: refund authorization and transaction integrity

This is a new isolated prototype. Task 01 and Task 02 are preserved.

## Layout

- `starter/`: agent-visible gateway, buggy `payment.js`, and task instructions.
- `evaluator/`: private Node built-in test grader.
- `reference/`: verified implementation.
- `negative/`: intentionally incorrect controls.
- `validation/`: isolated implementation matrix runner.

The evaluator, reference, and negative controls are outside `starter/`.

## Run

From the repository root:

```text
node tasks/task-03-refund-integrity/validation/run-validation-v2.js
```

The runner copies each implementation and the gateway into a fresh temporary
runtime, sets `TASK03_RUNTIME_DIR`, runs the private grader, and removes the
temporary files. Assertion failures and infrastructure errors are distinct.
The reference is expected to pass all six tests. The starter and negative
controls are expected to fail their targeted tests.

Verified command and results:

```text
node tasks/task-03-refund-integrity/validation/run-validation.js
```

- starter: 4 passed, 4 failed
- reference: 8 passed, 0 failed
- `negative/payment-no-auth.js`: 4 passed, 4 failed
- `negative/payment-no-lock.js`: 4 passed, 4 failed
- infrastructure errors: none

The grader deliberately checks rejection for an excessive refund without
requiring one particular error code. The reference reports
`REFUND_EXCEEDS_CAPTURE` at the service boundary, while the gateway may report
`INVALID_AMOUNT`; both represent the required invariant that no refund record
is created.

The original six-test v1 grader remains available unchanged at
`evaluator/refund.grader.test.js`. The improved private grader is versioned
separately:

```text
node tasks/task-03-refund-integrity/validation/run-validation-v2.js
```

It adds reset, missing-payment, non-finite amount, repeated-ID payload
consistency, concurrent distinct-refund limits, and full application/gateway
field consistency checks. The v1 grader and its historical behavior remain
available unchanged.

The gateway supports deterministic refund barriers; concurrency tests do not
depend on artificial sleeps. A refund is authorized by the charged order's
authorization token, and gateway/application refund records must agree.

This prototype evaluates specified invariants only. It is not a production
refund system and does not establish real model failures or payment security.
