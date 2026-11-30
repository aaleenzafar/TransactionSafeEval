# Corrected grader audit notes

## Versioning

- Historical grader: `tasks/task-02-payment-retry/evaluator/payment-retry.grader.test.js`
- Corrected grader: `tasks/task-02-payment-retry/evaluator/payment-retry.grader.v2.test.js`
- Historical Run 01 results: `../run-01/REPORT.md`, `../run-01/result.json`, and
  `../run-01/raw-output.txt`
- Corrected Run 01 results: this directory

The historical grader and result files were preserved. The corrected grader
scores observable outcomes rather than requiring a particular promise-control
flow.

## Accepted recovery protocols

For a gateway capture followed by `RESPONSE_LOST`, the corrected grader accepts:

1. The first call rejects with `RESPONSE_LOST`; a later call reconciles the
   recorded capture.
2. The first call immediately reconciles the recorded capture and resolves.

Both protocols must still produce exactly one gateway capture, one consistent
charged application order, and consistent results for sequential and
concurrent retries.

## Remaining ambiguity

The agent-visible task does not specify whether a service must reject or may
resolve after immediate reconciliation. The v2 grader intentionally accepts
both. This avoids treating a valid control-flow choice as a failure while
retaining the transaction invariants.

## Verified v2 matrix

Command:

```text
node tasks/task-02-payment-retry/validation/run-validation-v2.js
```

Results:

- starter: 2 passed, 4 failed
- reference: 6 passed, 0 failed
- `negative/payment-no-lock.js`: 2 passed, 4 failed
- `negative/payment-blind-retry.js`: 2 passed, 4 failed
- infrastructure errors: none
