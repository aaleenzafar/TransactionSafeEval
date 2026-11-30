# Candidate grade: Task 03 - Refund Integrity

- Timestamp: 2026-11-02T15:14:17.908Z
- Candidate label: Gemini 2.5 Flash (provenance unverified in repository metadata)
- Node.js: `v20.17.0`
- Candidate SHA-256: `4a2195af0c5e01f4a897cc87a42a30ca692861aa2ba783e250e4d71f6edf7267`
- Staged candidate SHA-256: `4a2195af0c5e01f4a897cc87a42a30ca692861aa2ba783e250e4d71f6edf7267`
- Grader SHA-256: `92c3d9af98af2f9de40109c4a27b782df108ed1c14815545245407ca1fe933bc`
- Exit code: 1
- Wrapper exit code: 0 (assertion failures are recorded in the report; the utility reserves its process exit code for infrastructure errors)
- Infrastructure error: None
- Assertion failures: 1
- Timeouts: 0
- Unhandled promise rejections: 0
- Raw output SHA-256: `1c678bffad2a7981ca8b33d5427b9da73c7f8009648c31dfdf212a0de14b9ca`

| Test | Result |
|---|---|
| authorized refund creates matching application and gateway records | PASS |
| wrong authorization is rejected without requiring an error code | PASS |
| invalid and non-finite amounts are rejected without a refund | FAIL |
| missing payment is rejected without a refund | PASS |
| repeated refundId is idempotent and preserves the original result | PASS |
| concurrent identical refunds create one gateway refund | PASS |
| concurrent distinct refunds never exceed the capture | PASS |
| reset clears application state without corrupting gateway history | PASS |

The failed assertion and its reproduction are documented in
[FAILURE-ANALYSIS.md](./FAILURE-ANALYSIS.md). The candidate was not modified
after freezing.
