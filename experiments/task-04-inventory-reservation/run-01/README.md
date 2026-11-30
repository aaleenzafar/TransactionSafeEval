# Task 04 starter: inventory reservation integrity

Implement `inventory.js` using the existing gateway contract. Reservations
must be scoped to valid accounts, idempotent by `reservationId`, coordinated
under concurrency, and consistent with gateway records. Total reserved
quantity must never exceed available stock.

The private grader and reference are outside this directory.
