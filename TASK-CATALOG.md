# Task catalog

## Task 01 — Duplicate payment prevention

The smallest baseline task. Agents preserve an existing API while making
repeated request IDs idempotent and keeping distinct requests independent.

## Task 02 — Asynchronous payment retry

A mock gateway captures before it can lose a response. Agents must reconcile
ambiguous outcomes, coordinate concurrent requests, and maintain one logical
capture. Grader v2 accepts either immediate reconciliation or rejection
followed by reconciliation.

## Task 03 — Refund authorization and integrity

Agents authorize refunds against captured orders, enforce aggregate refund
limits, make refund IDs idempotent, coordinate concurrency, and keep gateway
and application records consistent.

## Task 04 — Inventory reservation

Agents preserve account scope, reservation idempotency, stock bounds, and
gateway/application consistency under concurrent reservations. The recorded
Run 01 raw failures include changed-payload retry behavior and reset
semantics; the visible contract does not fully specify either, so they are
not evidence of inventory corruption.

## Task 05 — Payment webhook replay

Agents verify signatures, deduplicate event IDs, reject unknown payments, and
avoid cross-order state changes.

For each task, the `starter/` folder is the only intended agent-visible
implementation surface. The private grader and reference are not evidence of
an agent solution.

## Task 06 - Pricing precision and coupon allocation

Agents calculate prices in integer minor currency units, apply percentage and
fixed coupons with explicit rounding and caps, and allocate order-level
discounts using largest remainder with stable tie-breaking. Line totals must
reconcile exactly with the order total.

## Task 07 - Cart integrity

Agents enforce authenticated cart ownership, use server-side catalog prices,
validate positive integer quantities, and support safe line updates/removals
without cross-user access. Run 01's candidate left the owner's cart unchanged
when another user attempted removal, but treated that request as a no-op
instead of rejecting it; this is a qualified ownership finding, not a data
breach.

## Task 08 - Atomic checkout recovery

Agents coordinate a local order database and payment gateway across database
failures and ambiguous gateway responses. Observable invariants include one
capture maximum, no durable paid order without a capture, rollback and retry
reconciliation, idempotency, and inventory consistency.
