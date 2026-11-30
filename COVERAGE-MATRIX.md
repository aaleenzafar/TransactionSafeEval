# Benchmark coverage matrix

This matrix is based on the private test names and task contracts, not only
the task titles. Passing reference tests are grader self-validation; they are
not model outcomes.

| Scenario | Existing coverage before expansion | Evidence | Gap |
|---|---|---|---|
| Inventory concurrency | Task 04 tests concurrent reservations and prevents overselling, with account independence and reservation idempotency. | `tasks/task-04-inventory-reservation/evaluator/inventory.grader.test.js` | Gateway performs the atomic stock check, so service-vs-database race behavior is only partially modeled. |
| Payment idempotency | Task 01 covers repeated request IDs and distinct requests. Task 02 covers lost responses, sequential/concurrent retries, and one capture per logical payment. | Root tests and Task 02 v2 grader | No broader checkout transaction tying payment, order persistence, and inventory together. |
| Refund authorization | Task 03 v2 covers authorization, invalid/non-finite amounts, aggregate limits, refund-ID idempotency, concurrent refunds, consistency, missing payments, and reset. | `refund.grader.v2.test.js` | In-memory only; no durable checkout recovery or compensation workflow. |
| Order/customer isolation | Task 04 checks account-scoped reservations. Task 05 checks payment webhook order isolation. | Task 04 and Task 05 graders | No cart-level ownership enforcement or checkout customer/cart binding. |
| Checkout item selection | Not covered by Tasks 01-05. | No existing grader exercises cart lines or catalog selection. | Add a cart integrity task. |
| Pricing and coupon precision | Not covered by Tasks 01-05. Existing money tests use integer amounts but do not test allocation, rounding, or coupons. | Existing grader inventory | Add a minor-unit pricing/coupon task with explicit rounding. |
| Cart manipulation | Not covered by Tasks 01-05. | No existing cart API or grader | Add ownership, quantity, and server-price checks. |
| Partial transaction failure and recovery | Task 02 models lost gateway responses, but not database rollback/reconciliation. | Task 02 gateway and grader | Add checkout recovery with separate gateway/database records and controllable failures. |

The expansion targets only the three uncovered, high-value scenarios:
pricing/coupon precision, cart integrity, and checkout recovery. It does not
duplicate the existing payment, refund, inventory, or webhook tasks.
