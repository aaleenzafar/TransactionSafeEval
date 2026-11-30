# Task 07 Run 01 failure analysis

## Confirmed failed group

The private grader group `cannot update or remove another user's line` fails
because `removeItem({ userId: "bob", sku: "book" })` returns Bob's empty cart
instead of throwing. The candidate does correctly reject Bob's attempted
update, and Alice's cart remains unchanged after both operations.

Direct reproduction with the frozen candidate:

- Alice owns `book` quantity 2.
- Bob's update throws `item not found`.
- Bob's removal returns `{ userId: "bob", items: [], total: 0 }`.
- Alice still owns `book` quantity 2.

This is a candidate defect against the grader's ownership invariant: an
unauthorized removal request is accepted as a successful operation. It is not
an infrastructure error, timeout, or unhandled rejection.

## Contract interpretation

The agent-visible README requires `userId` to be treated as the authenticated
identity and carts to be isolated by user. It says that removal deletes an
item, but does not explicitly state whether removing a missing item must throw
or be an idempotent no-op. The grader interprets an attempted removal of a
different user's line as an operation that must be rejected. That expectation
is security-oriented and consistent with ownership isolation, but the exact
error/no-op behavior is not fully explicit in the visible instructions.

The result is therefore recorded as a confirmed behavioral defect under the
grader's supported ownership invariant, with this contract ambiguity disclosed.
The frozen candidate and unchanged private grader were not modified.
