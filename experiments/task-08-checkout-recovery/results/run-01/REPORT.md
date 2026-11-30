# Candidate grade: Task 08 - Checkout Recovery

- Timestamp: 2026-11-04T17:22:10.404Z
- Candidate label: GitHub Copilot Auto (reported)
- Model provenance: underlying model version and independent session metadata not available
- Node.js: `v20.17.0`
- Candidate SHA-256: `d9a5fed8bc7f573d537821a1bfeda3fe1cf54df7386c5ff55e8574736c1a9144`
- Staged candidate SHA-256: `d9a5fed8bc7f573d537821a1bfeda3fe1cf54df7386c5ff55e8574736c1a9144`
- Grader SHA-256: `3a4e2bb3bbd574186b163b5a3f00e8877ff95cd224008417b97da40aa0dfb815`
- Exit code: 0
- Infrastructure error: None
- Assertion failures: 0
- Timeouts: 0
- Unhandled promise rejections: 0
- Raw output SHA-256: `a1a52c2264099c5319a068cb30999fff8270695356ac578f751a34f9fb780650`

| Test | Result |
|---|---|
| successful checkout is durable and consistent | PASS |
| same request is idempotent and payload mismatch is rejected | PASS |
| database failure rolls back durable state and retry reconciles capture | PASS |
| lost gateway response is reconciled without a second capture | PASS |
| capture barrier is controllable without timing assumptions | PASS |
| database commit barrier is controllable and does not expose a paid order early | PASS |
| inventory shortage never captures | PASS |
| different orders and keys remain isolated | PASS |

The frozen workspace contained only `checkout.js`, `gateway.js`, and
`README.md`. `gateway.js` and `README.md` match their canonical starter
hashes; only `checkout.js` differs. The candidate was not modified.
