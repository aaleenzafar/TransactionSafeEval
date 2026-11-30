# Task 05 starter: payment webhook replay integrity

Implement `webhook.js` so signed payment events can update the correct order
exactly once. Verify the gateway signature, reject unknown accounts/orders and
duplicate event IDs, and preserve valid order-state transitions. The private
grader and reference are outside this directory.
