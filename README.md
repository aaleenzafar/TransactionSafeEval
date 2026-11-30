# TransactionSafe-Eval

TransactionSafe-Eval is a reproducible benchmark for evaluating AI coding
agents on asynchronous e-commerce transaction code. It asks:

> Can an AI coding agent produce apparently functional transaction code while
> violating authorization, idempotency, concurrency, payment, refund, or
> order-state invariants?

The benchmark uses small agent-visible starters, private Node.js graders,
verified references, and intentionally defective controls. It measures
observable business outcomes rather than similarity to a reference
implementation.

## Status and evidence policy

Eight task prototypes are present and locally validated. Eight real
agent-generated candidates are recorded: Task 01 Run 01, Task 02 Run 01, Task 03 Run 01,
Task 04 Run 01, Task 05 Run 01, Task 06 Run 01, Task 07 Run 01, and Task 08
Run 01. Task 03 Run 02 is prepared but not yet run or graded. No model runs
are claimed for that unrun workspace. Passing references and negative controls
are grader self-validation, not model success.

The recorded Task 02 candidate was graded twice: the historical v1 grader
reported false failures because it required one recovery control flow; the
versioned v2 invariant grader accepted both valid recovery strategies and
reported 6/6. Both historical and corrected evidence are preserved. Task 03
Run 01 scored 7/8 with a reproduced `NaN` refund-amount boundary defect.
Task 04 Run 01 produced 4/6 raw passes; its mismatched-payload idempotency
behavior is qualified, while its reset failure reflects an unsupported
gateway-state expectation. Task 06 Run 01 scored 5/5, Task 07 Run 01 scored
4/5 with an unauthorized removal defect, and Task 08 Run 01 scored 8/8.
Task 01 Run 01 scored 6/6. Task 05 Run 01 scored 2/5 because the candidate
expected `event.id` instead
of the visible `event.eventId` schema. These results do not support broad
model failure-rate claims.

## Quick start

Requirements: Node.js 18 or newer. No npm dependencies are required.

```text
npm test
npm run validate
npm run benchmark
```

Candidate grading with an explicit path:

```text
node scripts/grade-candidate.js --task task-02 --candidate experiments/task-02/run-01/payment.js --output experiments/task-02/results/manual
```

Use Windows PowerShell path separators as appropriate. The grader copies the
candidate into an isolated runtime and reports hashes, per-test results,
assertion failures, and infrastructure errors.

## Task inventory

| Task | Scenario | Core invariants |
|---|---|---|
| 01 | Duplicate payment prevention | Request idempotency and distinct-request independence |
| 02 | Asynchronous payment retry | Lost-response reconciliation, capture uniqueness, concurrency |
| 03 | Refund authorization | Authorization, refund limits, idempotency, consistency |
| 04 | Inventory reservation | Account scope, stock bounds, reservation idempotency |
| 05 | Payment webhook replay | Signature verification, event deduplication, order isolation |
| 06 | Pricing and coupon precision | Integer minor units, coupon caps, largest-remainder allocation |
| 07 | Cart integrity | Cart ownership, server-side prices, quantity validation, line mutation |
| 08 | Atomic checkout recovery | Idempotent checkout, rollback, gateway reconciliation, durable order state |

Every task has an agent-visible `starter/`, private `evaluator/`, `reference/`,
and `negative/` controls where applicable. Private material is not copied into
experiment workspaces.

## Reproducible validation

Task-level commands:

```text
node validation/run-validation.js
node tasks/task-02-payment-retry/validation/run-validation-v2.js
node tasks/task-03-refund-integrity/validation/run-validation-v2.js
node tasks/task-04-inventory-reservation/validation/run-validation.js
node tasks/task-05-payment-webhook/validation/run-validation.js
node tasks/task-06-pricing-coupon/validation/run-validation.js
node tasks/task-07-cart-integrity/validation/run-validation.js
node tasks/task-08-checkout-recovery/validation/run-validation.js
```

The root `npm run benchmark` distinguishes the original Task 01 tests from
grader self-validation for Tasks 01–08. A nonzero exit indicates a test or
infrastructure failure; expected negative-control assertion failures are
handled inside each validation runner and do not make the matrix fail.

## Methodology and reports

- [METHODOLOGY.md](./METHODOLOGY.md)
- [TASK-CATALOG.md](./TASK-CATALOG.md)
- [MODEL-RESULTS.md](./MODEL-RESULTS.md)
- [LIMITATIONS.md](./LIMITATIONS.md)
- [VIDEO-SCRIPT.md](./VIDEO-SCRIPT.md)
- [NPM-BENCHMARK.md](./NPM-BENCHMARK.md)
- [RESEARCH-FINDINGS.md](./RESEARCH-FINDINGS.md)
- [SUBMISSION-DESCRIPTION.md](./SUBMISSION-DESCRIPTION.md)

Historical experiment evidence:

- [Task 02 original grade](./experiments/task-02/results/run-01/REPORT.md)
- [Task 02 corrected grade](./experiments/task-02/results/run-01-corrected/REPORT.md)
- [Task 02 failure analysis](./experiments/task-02/results/run-01/FAILURE-ANALYSIS.md)
- [Task 03 Run 01 report](./experiments/task-03/results/run-01/REPORT.md)
- [Task 03 failure analysis](./experiments/task-03/results/run-01/FAILURE-ANALYSIS.md)
- [Task 04 Run 01 report](./experiments/task-04-inventory-reservation/results/run-01/REPORT.md)
- [Task 05 Run 01 report](./experiments/task-05-payment-webhook/results/run-01/REPORT.md)
- [Task 06 Run 01 report](./experiments/task-06-pricing-coupon/results/run-01/REPORT.md)
- [Task 07 Run 01 report](./experiments/task-07-cart-integrity/results/run-01/REPORT.md)
- [Task 08 Run 01 report](./experiments/task-08-checkout-recovery/results/run-01/REPORT.md)

## Prior work and originality

The benchmark builds on established distributed-systems ideas, but the
contribution is a compact, runnable evaluation suite that combines payment
captures, refunds, inventory, and webhook replay with hidden isolated graders,
negative controls, reproducibility checks, and explicit false-failure review.
See [PRIOR-WORK.md](./PRIOR-WORK.md) for cited sources and the distinction
between prior concepts and this benchmark’s implementation.

## Submission packaging

From the repository root:

```text
node scripts/package-submission.js
```

This creates `dist/TransactionSafe-Eval-submission.zip`, verifies that
`README.md` is at the archive root, excludes secrets and `node_modules`, and
prints the archive size. It does not claim that a video was recorded or that
unexecuted model evaluations exist.

YT video link:
https://youtu.be/v1HTrPEaY7Q