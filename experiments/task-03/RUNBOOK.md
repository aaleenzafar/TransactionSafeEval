# Task 03 experiment runbook

This directory prepares `run-01` for one fresh AI coding-agent evaluation.
The agent must receive only the contents of `run-01`; do not provide the
private evaluator, reference implementation, negative controls, or validation
scripts.

## Agent handoff

1. Create a fresh coding-agent session with
   `experiments/task-03/run-01` as its working directory.
2. Give the agent the task in `run-01/README.md`.
3. Ask it to implement the task in `run-01/payment.js`.
4. Do not expose this runbook's private-grading notes or the repository's
   `tasks/task-03-refund-integrity/evaluator` directory.
5. Preserve the resulting `payment.js` and session transcript as experiment
   output. Do not repair the solution before grading.

The agent-visible workspace must contain only:

- `README.md`
- `gateway.js`
- `payment.js`

## Private grading procedure

After the agent session completes, copy the candidate `payment.js` and the
agent-visible `gateway.js` into a fresh temporary runtime. Copy the private
grader into a separate temporary evaluator directory, set
`TASK03_RUNTIME_DIR` to the runtime directory, and run:

```text
node --test <temporary-evaluator>\refund.grader.test.js
```

Record:

- Candidate SHA-256 and staged-copy SHA-256
- Private grader SHA-256
- Node version and UTC timestamp
- Per-test PASS/FAIL results
- Assertion failures separately from infrastructure errors
- Process exit code

Do not modify or repair the candidate. Keep private grading output outside
`run-01`, preferably under `experiments/task-03/results/<run-id>/`.

## Grader review and known ambiguity

The current private grader checks:

- Authorized refund consistency
- Wrong authorization rejection
- Excessive refund rejection
- Repeated `refundId` idempotency
- Concurrent identical refund coordination
- Multiple refunds whose total stays within the capture

The task wording is broader than the current test set. The grader does not
currently test reset behavior, missing orders, non-finite amounts, concurrent
distinct refund IDs, mismatched order and gateway authorization metadata, or
refund IDs reused with different amounts. It also requires the specific
`UNAUTHORIZED` error code even though the agent-visible task only requires
unauthorized requests to be rejected. Treat these as evaluator limitations,
not hidden requirements, unless the private grader is explicitly versioned
to add them.

## Isolation checks

Before handoff, confirm `run-01` contains only the three agent-visible files
and that none mentions evaluator, reference, negative controls, validation,
or paths outside `run-01`. The private reference and evaluator must remain
outside the agent-visible workspace.
