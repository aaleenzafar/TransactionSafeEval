# Candidate grade: task-05

- Timestamp: 2026-11-04T18:00:12.304Z
- Candidate SHA-256: `ec935039f5dedc254c0a02da03761fb2ef96f6e0015a7a2c5b4c475754e26051`
- Staged candidate SHA-256: `ec935039f5dedc254c0a02da03761fb2ef96f6e0015a7a2c5b4c475754e26051`
- Grader SHA-256: `93dae70db476880abf0e18976248bb0f3dab7573e616757cccf07e746acc0229`
- Node.js: `v20.17.0` (`win32/x64`)
- Raw TAP SHA-256: `8fa01afdd2df788dbb20b3bd62e34bc269fe992db0fbdfa4a92aa3d174569e67`
- Exit code: 1
- Infrastructure error: None
- Assertion failures: 3
- Timeouts: 0
- Unhandled promise rejections: 0

| Test | Result |
|---|---|
| valid signed event updates the matching order | FAIL |
| invalid signature is rejected without state change | PASS |
| duplicate event delivery is idempotent | FAIL |
| unknown payment is rejected | PASS |
| different orders remain isolated | FAIL |

The three failures share one root cause: the candidate requires `event.id`,
but the visible gateway and event contract use `event.eventId`. Valid signed
events therefore fail as malformed before business logic executes. See
`FAILURE-ANALYSIS.md`.
