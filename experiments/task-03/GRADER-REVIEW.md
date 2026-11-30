# Task 03 grader review

The private grader is usable for the initial experiment and its reference
passes all six tests. It checks the main authorization, amount, idempotency,
concurrency, and consistency invariants.

## Ambiguities and coverage gaps

1. The wrong-authorization test requires error code `UNAUTHORIZED`, while the
   agent-visible task only says to reject unauthorized requests. A valid
   implementation using a different documented error code could be rejected.
2. `reset()` is part of the public API but has no grader test.
3. Missing orders are not tested.
4. Non-finite amounts (`NaN`, `Infinity`, strings) are not tested.
5. Concurrent refunds with distinct `refundId` values are not tested. This is
   relevant to aggregate refund limits.
6. Reusing an existing `refundId` with different amount or payment details is
   not tested.
7. The grader does not explicitly compare every application field against the
   gateway record, such as `paymentId` and `refundId`.
8. The gateway's captured authorization token and the application order token
   are identical in the fixture, so metadata disagreement is not tested.

These are documented limitations for the experiment, not changes to the
agent-visible task or grader. The Task 03 starter has not been solved.
