# Task 02 prototype: asynchronous payment retry

This is a new, isolated prototype. The existing Task 01 files, grader, and
validation setup are preserved.

## Layout

- `starter/` is the agent-visible task surface:
  - `gateway.js` is an asynchronous mock gateway.
  - `payment.js` is a realistic starter with a documented lost-response retry
    bug.
- `evaluator/` contains evaluator-only tests.
- `reference/` contains the verified reference implementation.
- `negative/` contains intentionally broken controls.
- `validation/` contains the runner for all implementations.

Evaluator tests and solutions are outside `starter/` so an agent given only the
starter cannot read the expected implementation or grader.

## Run commands

From the repository root:

```text
node --test tasks/task-02-payment-retry/evaluator/payment-retry.grader.test.js
```

This direct command runs the grader against the documented buggy starter by
default. To run the complete implementation matrix, use:

```text
node tasks/task-02-payment-retry/validation/run-validation.js
```

The runner stages each implementation and the gateway into a fresh temporary
directory, runs Node's built-in test runner, removes the temporary directory,
and prints pass/fail for every test and implementation.

The direct starter command is expected to exit with code `1`, because the
starter intentionally fails four retry/idempotency assertions. The matrix
runner is expected to exit with code `0` when its complete expected-outcome
matrix is observed.

For reproducibility, run the matrix repeatedly:

```powershell
1..3 | ForEach-Object {
  node tasks/task-02-payment-retry/validation/run-validation.js
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
```

The validation run used three consecutive executions. Each produced the same
counts and exit code:

- starter: 1 passed, 5 failed
- reference: 6 passed, 0 failed
- `negative/payment-no-lock.js`: 2 passed, 4 failed
- `negative/payment-blind-retry.js`: 1 passed, 5 failed
- matrix exit code: `0`

The runner's temporary staging also verifies hidden-test isolation by loading
the evaluator from a temporary evaluator directory and the candidate from a
separate temporary runtime directory. The evaluator and reference paths are
not present below `starter/`. Protected source hashes were unchanged before
and after validation.

## Model and assumptions

The gateway records a capture before optionally throwing `RESPONSE_LOST`.
Therefore a lost response means the remote capture may already exist. A
payment is identified by `paymentId`; application orders and gateway charges
are separate records. The reference reconciles existing gateway captures and
coalesces concurrent calls by `paymentId`.

Tests use a controllable capture barrier rather than sleeps for concurrency.
The gateway also supports a configurable delay for delay-oriented experiments.

The grader was corrected after validation exposed a synchronization defect in
the concurrent-after-lost-response test. A correct implementation reconciles
the already-recorded gateway capture and therefore must not enter a new
capture barrier. The test now starts two retry calls concurrently and uses
`Promise.all` to observe their shared reconciliation result; the barrier
remains in the concurrent-first-attempt test where a gateway capture is
expected.

The expected validation matrix is:

- The reference passes all six tests.
- The starter fails the lost-response, sequential-retry, concurrent-retry,
  concurrent-after-lost-response, and at-most-one-capture tests.
- Both negative controls fail their intended retry/idempotency tests.

Infrastructure errors (staging, process launch, module loading, or missing
test output) are reported separately from assertion failures. Passing this
prototype does not establish real model failures, production payment
security, gateway correctness, or distributed-system guarantees.
