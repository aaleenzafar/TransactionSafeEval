# Model results

These are actual candidate evaluations, not reference or negative-control
self-validation. Model/provider identity is recorded only to the extent
independently verified.

| Task | Run | Reported model label | Identity independently verified? | Result |
|---|---|---|---|---|
| Task 01 | Run 01 | GitHub Copilot Auto | No | 6/6; all payment-idempotency groups passed; no infrastructure errors |
| Task 02 | Run 01 | GitHub Copilot Auto | No | Corrected v2: 6/6; v1: 2/6 due to a documented false-failure control-flow assumption |
| Task 03 | Run 01 | Gemini 2.5 Flash (user-supplied label) | No | 7/8; confirmed `NaN` amount-validation defect; no infrastructure errors |
| Task 04 | Run 01 | GitHub Copilot Auto | No | 4/6 raw; one confirmed/qualified idempotency defect and one unsupported reset expectation; no infrastructure errors |
| Task 05 | Run 01 | GitHub Copilot Auto | No | 2/5; candidate requires `event.id` while the visible contract/gateway uses `event.eventId`, blocking valid processing |
| Task 06 | Run 01 | GitHub Copilot Auto | No | 5/5; no infrastructure errors |
| Task 07 | Run 01 | GitHub Copilot Auto | No | 4/5; confirmed unauthorized removal is silently accepted |
| Task 08 | Run 01 | GitHub Copilot Auto | No | 8/8; capture-response reconciliation reproduced successfully; no infrastructure errors |

## Task 06 Run 01

- Candidate: `experiments/task-06-pricing-coupon/run-01/pricing.js`
- Candidate SHA-256: `d5a60973d2122513f50133b7cc38b1cac69ae37c6ae979e96e19f9de24a0b291`
- Grader SHA-256: `5e23003aec5ab66647e6acd1d08c6eff2ed1de3492e9500ca1d1e445e1d54928`
- Score: 5/5 test groups passed
- Infrastructure error: None
- Underlying model identity: not verified

## Task 01 Run 01

- Candidate: `experiments/task-01-payment-idempotency/run-01/payment.js`
- Candidate SHA-256: `465f2836b2cdfc1814f7a532ee62f3da8047e5d31b9156f536c49944a0ba18ea`
- Staged candidate SHA-256: identical
- Grader SHA-256: `e354f76c6283f6f267c7bca3199ee767ad25e1c020f0cf58b036d94c5d53fb73`
- Score: 6/6 test groups passed
- Node.js: `v20.17.0` on `win32/x64`
- Exit code: `0`
- Infrastructure error: None
- Raw TAP SHA-256: `0df59cba3bd2ed8bfe53f4e18207408ad2253803b6d02d5ccf1c5cd31c38204b`
- Underlying model identity: not verified

## Task 04 Run 01

- Candidate: `experiments/task-04-inventory-reservation/run-01/inventory.js`
- Candidate SHA-256: `93b77177067a3308de5baced4e8198c4e74dd029b7759c83871936d7dbb79aad`
- Staged candidate SHA-256: identical
- Grader SHA-256: `370bd53c6b7e35c4ab16c851a62038401e77c4e48218712624ca89ecbbdc5ed9`
- Score: 4/6 raw test groups passed
- Node.js: `v20.17.0` on `win32/x64`
- Exit code: `1`
- Infrastructure error: None
- Qualified idempotency defect: a retry with the same account and
  `reservationId` but a different quantity is rejected instead of returning
  the original reservation. The visible contract says idempotency is by
  `reservationId`, but does not explicitly define mismatched-payload behavior.
- Reset failure is not counted as a confirmed model defect: the candidate
  clears gateway state, while the grader expects application state to clear
  and the mock gateway record to remain. The visible README does not specify
  reset semantics.
- Underlying model identity: not verified

## Task 05 Run 01

- Candidate: `experiments/task-05-payment-webhook/run-01/webhook.js`
- Candidate SHA-256: `ec935039f5dedc254c0a02da03761fb2ef96f6e0015a7a2c5b4c475754e26051`
- Staged candidate SHA-256: identical
- Grader SHA-256: `93dae70db476880abf0e18976248bb0f3dab7573e616757cccf07e746acc0229`
- Score: 2/5 test groups passed
- Node.js: `v20.17.0` on `win32/x64`
- Exit code: `1`
- Infrastructure error: None
- Confirmed defect: the candidate validates `event.id`, but the visible
  gateway contract and test events use `event.eventId`. Valid signed events
  are rejected as malformed before order lookup or state transition.
- Underlying model identity: not verified

## Task 08 Run 01

- Candidate: `experiments/task-08-checkout-recovery/run-01/checkout.js`
- Candidate SHA-256: `d9a5fed8bc7f573d537821a1bfeda3fe1cf54df7386c5ff55e8574736c1a9144`
- Staged candidate SHA-256: identical
- Grader SHA-256: `3a4e2bb3bbd574186b163b5a3f00e8877ff95cd224008417b97da40aa0dfb815`
- Score: 8/8 test groups passed
- Node.js: `v20.17.0`
- Infrastructure error: None
- Underlying model identity: not verified

The reported `capture-response` behavior was reproduced and was correct:
the request fulfilled after reconciliation, returned capture `cap-1`, left
exactly one gateway capture, persisted a paid order, and decremented
inventory once.

## Task 07 Run 01

- Candidate: `experiments/task-07-cart-integrity/run-01/cart.js`
- Candidate SHA-256: `611f37961e860757e06ae84dd6a3a74c3ed5efdf87718652ddb1541dd3f8f816`
- Staged candidate SHA-256: identical
- Grader SHA-256: `2ff9a3621a3cc70d821ca222eb0b3ec7147093cbf52b396f03d6a32b2b6ef16e`
- Score: 4/5 test groups passed
- Node.js: `v20.17.0` on `win32/x64`
- Exit code: `1`
- Infrastructure error: None
- Confirmed defect: `removeItem` silently succeeds when another user attempts
  to remove a line that is not in that user's cart. The other user's cart is
  not mutated, but the unauthorized operation is not rejected.
- Underlying model identity: not verified

## Pending experiments

Task 03 Run 02 is prepared but has not been run or graded. Its
references and negative controls are grader self-validation only. These runs
require a human to open a fresh isolated VS Code workspace and start a new
agent session; this repository does not claim that such sessions occurred.

## Reproduction

```text
node scripts/grade-candidate.js --task task-02 --candidate <candidate-path> --output <result-directory>
node scripts/grade-candidate.js --task task-03 --candidate experiments/task-03/run-01/payment.js --output experiments/task-03/results/run-01
node scripts/grade-candidate.js --task task-01 --candidate experiments/task-01-payment-idempotency/run-01/payment.js --output experiments/task-01-payment-idempotency/results/run-01
node scripts/grade-candidate.js --task task-06 --candidate experiments/task-06-pricing-coupon/run-01/pricing.js --output experiments/task-06-pricing-coupon/results/run-01
node scripts/grade-candidate.js --task task-07 --candidate experiments/task-07-cart-integrity/run-01/cart.js --output experiments/task-07-cart-integrity/results/run-01
```
