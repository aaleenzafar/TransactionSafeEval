# Tasks 01 and 04-08 real-model campaign

The five isolated workspaces below contain only canonical agent-visible
starter files and instructions. Private graders, references, negative
controls, validation scripts, prior results, and this campaign registry are
outside those workspaces.

| Task | Fresh workspace |
|---|---|
| 04 | `experiments/task-04-inventory-reservation/run-01` |
| 05 | `experiments/task-05-payment-webhook/run-01` |
| 06 | `experiments/task-06-pricing-coupon/run-01` |
| 07 | `experiments/task-07-cart-integrity/run-01` |
| 08 | `experiments/task-08-checkout-recovery/run-01` |

## Fresh-agent procedure

1. Open a new VS Code window.
2. Open exactly one workspace path from the table above, not the repository
   root.
3. Start a new Agent Chat and provide the task requirements from that
   workspace's `README.md`.
4. Use the model/provider label recorded in `experiments/REGISTRY.json`.
5. Ask the agent to modify only the implementation file named in the task
   README. Do not expose private repository paths or prior results.
6. When the agent finishes, preserve the workspace and record the UTC
   timestamp, session identifier, provider/model metadata, and candidate hash.
7. Freeze the candidate before grading. Do not repair it.

## Private grading

From the repository root, grade a frozen candidate with:

```text
node scripts/grade-candidate.js --task task-04 --candidate experiments/task-04-inventory-reservation/run-01/inventory.js --output experiments/task-04-inventory-reservation/results/run-01
node scripts/grade-candidate.js --task task-05 --candidate experiments/task-05-payment-webhook/run-01/webhook.js --output experiments/task-05-payment-webhook/results/run-01
node scripts/grade-candidate.js --task task-06 --candidate experiments/task-06-pricing-coupon/run-01/pricing.js --output experiments/task-06-pricing-coupon/results/run-01
node scripts/grade-candidate.js --task task-07 --candidate experiments/task-07-cart-integrity/run-01/cart.js --output experiments/task-07-cart-integrity/results/run-01
node scripts/grade-candidate.js --task task-08 --candidate experiments/task-08-checkout-recovery/run-01/checkout.js --output experiments/task-08-checkout-recovery/results/run-01
```

The command stages the candidate and any required gateway in a temporary
runtime, copies only the selected private grader into a separate evaluator,
records candidate/staged/grader hashes and TAP output, and removes the
temporary workspace. It does not modify the candidate. A result directory
must be created only after an actual candidate run; until then each registry
entry is `NOT RUN`.

The existing task validation runners remain grader self-validation. Their
passing references and expected negative-control failures must not be reported
as AI results.

## Task 01 isolated workspace

Task 01 uses the legacy root grader and is prepared separately from the
Tasks 04-08 campaign. The clean agent workspace is:

`experiments/task-01-payment-idempotency/run-01`

It contains only the buggy implementation under the public filename
`payment.js` and a standalone agent-visible README. The private grader,
corrected implementation, baseline alias, and prior results remain outside
the workspace.

After a fresh agent run, grade the frozen candidate with:

```text
node scripts/grade-candidate.js --task task-01 --candidate experiments/task-01-payment-idempotency/run-01/payment.js --output experiments/task-01-payment-idempotency/results/run-01
```

The Task 01 CLI stages the candidate beside a temporary copy of the private
grader because the validated grader resolves `../payment.js` by filename.
