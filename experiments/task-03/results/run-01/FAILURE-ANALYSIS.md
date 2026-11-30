# Task 03 Run 01 failure analysis

## Provenance

The candidate was supplied as the Gemini 2.5 Flash Task 03 solution. The
repository contains no independent transcript, provider response, or model
metadata that verifies that identity, so the label is recorded as
**user-supplied and unverified**. The frozen candidate was not modified.

- Candidate: `experiments/task-03/run-01/payment.js`
- Candidate SHA-256:
  `4a2195af0c5e01f4a897cc87a42a30ca692861aa2ba783e250e4d71f6edf7267`
- Private grader:
  `tasks/task-03-refund-integrity/evaluator/refund.grader.v2.test.js`
- Grader SHA-256:
  `92c3d9af98af2f9de40109c4a27b782df108ed1c14815545245407ca1fe933bc`

## Observed result

The isolated v2 run completed with seven passing test groups and one failed
assertion. The child Node test process exited with code 1. There were no
infrastructure errors, timeouts, or unhandled promise rejections.

The failed group was:

`invalid and non-finite amounts are rejected without a refund`

The raw TAP output reports:

`AssertionError: Missing expected rejection.`

The failure occurred for the `NaN` case in the test's amount list
`[0, -1, 10001, Number.NaN, Number.POSITIVE_INFINITY]`.

## Reproduction

Using the unchanged candidate and its unchanged agent-visible gateway:

| Amount | Observed outcome | Gateway/application state |
|---|---|---|
| `0` | Rejected | No gateway refund; no application refund |
| `-1` | Rejected | No gateway refund; no application refund |
| `10001` | Rejected | No gateway refund; no application refund |
| `NaN` | **Fulfilled** | One gateway refund and one application refund, with the amount serialized as `null` in JSON |
| `Infinity` | Rejected | No gateway refund; no application refund |

For the rejected finite-invalid cases, the candidate's catch path also
attempts to call `rejectRefundPromise` outside the lexical block where it is
declared, so the observed rejection is a `ReferenceError` rather than the
intended validation error. The grader does not require a specific error type
and those requests leave both stores unchanged, so this does not create an
additional grader failure.

## Classification

This is a **confirmed candidate failure**, not an infrastructure failure:

1. `NaN` bypasses the candidate's checks `amount <= 0` and
   `projectedRefundedAmount > originalAmount`.
2. The gateway also accepts `NaN` because its comparisons are false.
3. The service records and returns a refund that is not a valid finite
   currency amount.
4. The v2 grader observes a fulfilled request where the task requires invalid
   requests to be rejected and no refund to be created.

The expectation is supported by the agent-visible contract in
`experiments/task-03/run-01/README.md`, which requires the service to reject
invalid requests and prevent invalid refund operations. The exact
non-finite boundary is not spelled out in that README, so the result should
be described as a boundary-case failure rather than evidence about all
possible numeric validation behavior. The v2 grader's explicit non-finite
cases are a documented strengthening of that invariant, not a
reference-implementation control-flow requirement.

No grader defect or false failure was found. The reference implementation
passes this group, and the candidate demonstrably creates the invalid refund.

## Reproduction command

From the repository root:

```text
node scripts/grade-candidate.js --task task-03 --candidate experiments/task-03/run-01/payment.js --output experiments/task-03/results/run-01
```

The command stages the candidate and gateway in a temporary runtime, copies
the private grader to a separate temporary evaluator, records matching
candidate/staged hashes, and removes the temporary workspace after execution.
