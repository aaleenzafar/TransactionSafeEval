# Prior work disclosure

The benchmark uses established ideas and does not claim to invent them:

1. Stripe documents idempotency keys for safely retrying requests and notes
   that reused keys are compared with original parameters:
   <https://docs.stripe.com/api/idempotent_requests>
2. Stripe documents that webhook consumers must handle duplicate event
   deliveries:
   <https://docs.stripe.com/webhooks#handle-duplicate-events>
3. Martin Fowler's Idempotent Receiver pattern describes identifying requests
   so a server can return a saved response after a lost response and retry:
   <https://martinfowler.com/articles/patterns-of-distributed-systems/idempotent-receiver.html>

What is original here is the benchmark packaging: agent-visible transaction
starters, private isolated graders, references, negative controls, deterministic
concurrency barriers, versioned false-failure corrections, candidate hashes,
and explicit separation of self-validation from real model outcomes.

These sources are conceptual background, not copied implementation code.
