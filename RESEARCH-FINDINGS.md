# TransactionSafe-Eval research findings

## What the benchmark measures

TransactionSafe-Eval tests whether coding agents preserve observable
e-commerce transaction invariants when ordinary happy-path functionality is
not enough. The eight tasks cover payment idempotency and recovery, refund
authorization, inventory reservation, webhook replay, pricing precision,
cart ownership, and atomic checkout recovery.

The central distinction is between visible functionality - for example,
“an order can be created” - and private business-integrity behavior:

- one logical payment produces at most one capture;
- retries and lost responses reconcile rather than duplicate;
- refunds are authorized, bounded, and idempotent;
- inventory and carts remain scoped to the correct account;
- webhook replays cannot mutate state twice or cross order boundaries;
- money calculations use explicit integer-unit rounding and reconcile exactly;
- checkout cannot leave a durable paid order and gateway state inconsistent.

## Evaluation design

Each task has a small agent-visible starter and instructions. Private
evaluators, verified references, and deliberately defective controls remain
outside the agent workspace. Graders use Node’s built-in test runner,
observable state, isolated temporary runtimes, SHA-256 hashes, and
controllable promise barriers instead of timing-based concurrency guesses.

Reference and negative-control matrices are infrastructure self-validation.
They establish that the grader can recognize a known-correct implementation
and targeted defects; they are not model results.

## Verified model evidence

Eight actual candidate evaluations are recorded:

| Task | Candidate label | Result | Interpretation |
|---|---|---|---|
| 01 | GitHub Copilot Auto | 6/6 | All payment-idempotency groups passed; provider/model identity was not independently verified. |
| 02 | GitHub Copilot Auto | 6/6 on corrected v2 | Historical v1 was a false failure caused by requiring one valid lost-response control flow. |
| 03 | Gemini 2.5 Flash (label unverified) | 7/8 | One confirmed boundary defect: `NaN` refund amounts were accepted and recorded. |
| 04 | GitHub Copilot Auto | 4/6 raw | Same-ID retry with a changed quantity is rejected; reset test is an unsupported/ambiguous gateway-state expectation. Provider/model identity was not independently verified. |
| 05 | GitHub Copilot Auto | 2/5 | Confirmed event-schema defect: candidate requires `event.id`, while the visible gateway contract uses `event.eventId`; valid signed events are rejected. Provider/model identity was not independently verified. |
| 06 | GitHub Copilot Auto | 5/5 | All private pricing/coupon groups passed; provider/model identity was not independently verified. |
| 07 | GitHub Copilot Auto | 4/5 | Confirmed unauthorized removal is silently accepted; provider/model identity was not independently verified. |
| 08 | GitHub Copilot Auto | 8/8 | Lost gateway response recovery was reproduced as a valid single-capture reconciliation; provider/model identity was not independently verified. |

No frontier-model identity is independently verified for these labels, and
eight runs cannot support general failure-rate or generalization claims.
Task 03 Run 02 is
prepared but unrun.

Task 04 produced four passing groups and two raw failures. The same
`reservationId` with a changed quantity was rejected with
`reservationId already used`; the visible contract requires idempotency by
`reservationId` but does not explicitly state whether a mismatched retry must
return the original result or reject. This is recorded as a qualified
idempotency defect rather than an unqualified failure.

The reset group is not counted as a genuine model failure. The candidate's
`reset()` clears both application reservations and the mock gateway's
reservations. The visible Task 04 README does not specify reset behavior, and
the grader expects the gateway record to remain (`0 !== 1`). That expectation
is therefore an evaluator-contract ambiguity/unsupported requirement, not
evidence of inventory corruption.

Task 05's three failed groups share one reproducible root cause. The frozen
candidate checks for `event.id`, but the agent-visible gateway's `deliver`
method and the visible test event use `eventId`. Consequently, valid signed
events fail with `Malformed event: missing event or event ID`; this prevents
the valid update, duplicate acknowledgment, and second-order isolation flows
from reaching their intended logic. Invalid-signature and unknown-payment
rejection groups pass. This is a genuine candidate contract/schema defect,
not an infrastructure error or grader ambiguity.

Task 07's failed ownership group is reproducible. The candidate rejects an
unauthorized update, but `removeItem` returns Bob's empty cart when Bob tries
to remove Alice's line instead of rejecting the operation. Alice's cart remains
unchanged. The agent-visible README requires authenticated user isolation and
that removal delete a line, but does not explicitly specify the error behavior
for a missing line; the private grader's rejection expectation is therefore a
security-oriented interpretation of the ownership invariant, not an
implementation-specific requirement.

## Reproducibility

```text
npm test
npm run validate
npm run benchmark
node scripts/grade-candidate.js --task task-06 --candidate experiments/task-06-pricing-coupon/run-01/pricing.js --output experiments/task-06-pricing-coupon/results/run-01
node scripts/grade-candidate.js --task task-07 --candidate experiments/task-07-cart-integrity/run-01/cart.js --output experiments/task-07-cart-integrity/results/run-01
```

The candidate grader records candidate/staged/grader hashes, TAP output,
per-test results, and infrastructure status. It never repairs a candidate.
