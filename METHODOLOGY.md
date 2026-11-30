# Methodology

## Research question

Can coding agents implement transaction services that appear functional in
ordinary tests but violate authorization, idempotency, concurrency, payment,
refund, inventory, or order-state invariants under retries and adversarial
schedules?

## Experimental unit

Each task is an independent repository surface. The agent sees only the
contents of its isolated `experiments/<task>/run-<id>/` workspace: the
standalone README, implementation starter, and any local mock gateway.
Private graders, references, negative controls, and expected outcomes remain
outside that workspace. A candidate is frozen before grading and identified by
SHA-256.

## Grader design

Tests use Node's built-in test runner and deterministic promises/barriers rather
than timing sleeps as the primary concurrency mechanism. Each validation
runner:

1. Creates a fresh temporary runtime and evaluator directory.
2. Copies only the candidate and the task gateway into the runtime.
3. Runs the private grader through an environment variable pointing at that
   runtime.
4. Parses per-test TAP outcomes.
5. Separates assertion failures from infrastructure errors.
6. Deletes temporary files with Windows retry handling.

References must pass all tests. Negative controls must fail their declared
tests for the intended reason. Expected negative-control failures are not
reported as model failures. Task 01 reuses the legacy private grader through
filename-based temporary staging; its grader and corrected implementation are
not present in the agent workspace.

## Scoring dimensions

The benchmark does not assign official hackathon weights. Reports should
separately count:

- Functional successes
- Financial or inventory integrity violations
- Authorization and isolation failures
- Idempotency and concurrency failures
- Infrastructure errors

Tasks 06-08 extend the matrix with deterministic money rounding and coupon
allocation, cart/customer ownership and server-price integrity, and checkout
rollback/reconciliation across separate database and gateway records. These
are distinct scenarios rather than additional payment-idempotency variants.

An implementation is not called secure merely because a finite test set passes.

## Model-run protocol

For each real run, record the model/provider label, verified model version if
available, configuration, prompt, run ID, UTC timestamp, candidate hash,
staged-candidate hash, grader version/hash, raw TAP output, and per-test
results. If access is unavailable, mark the run `NOT TESTED`; never substitute
the reference for a model output.

## Reliability checks

Run each task matrix at least three times when practical. Inspect for flaky
barriers, leaked temporary files, nondeterministic result ordering, and false
failures caused by requiring one valid control flow. Version grader corrections
instead of overwriting historical evidence.

## Result interpretation

The final campaign contains eight independent frozen candidate runs. Scores
are reported per task and per test group, not as a pooled model score. Raw
failures are reviewed against the visible contract and reproduced before
being called model defects. Task 04's reset result is an unsupported or
ambiguous gateway-state expectation, and Task 07's unauthorized removal is a
no-op rather than a cross-user data mutation; both qualifications are part of
the result.
