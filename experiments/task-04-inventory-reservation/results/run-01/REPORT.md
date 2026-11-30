# Candidate grade: task-04

- Timestamp: 2026-11-04T17:46:34.366Z
- Candidate SHA-256: `93b77177067a3308de5baced4e8198c4e74dd029b7759c83871936d7dbb79aad`
- Staged candidate SHA-256: `93b77177067a3308de5baced4e8198c4e74dd029b7759c83871936d7dbb79aad`
- Grader SHA-256: `370bd53c6b7e35c4ab16c851a62038401e77c4e48218712624ca89ecbbdc5ed9`
- Node.js: `v20.17.0` (`win32/x64`)
- Raw TAP SHA-256: `0798b3eefe8d9a6dd925219d40fd1f290afeaa0c3a39d38510a42a61d72c6732`
- Exit code: 1
- Infrastructure error: None
- Assertion failures: 2
- Timeouts: 0
- Unhandled promise rejections: 0

| Test | Result |
|---|---|
| valid reservation is consistent | PASS |
| unknown account is rejected without reservation | PASS |
| repeated reservationId is idempotent | FAIL |
| concurrent reservations cannot oversell stock | PASS |
| different accounts remain independent when stock permits | PASS |
| reset clears application state | FAIL |

The repeated-reservation failure is a qualified idempotency defect: the
candidate rejects a same-ID retry with a changed quantity rather than
returning the original result. The reset failure is an evaluator-contract
ambiguity: the candidate clears gateway state, while the grader expects the
gateway record to remain; the visible README does not specify this behavior.
