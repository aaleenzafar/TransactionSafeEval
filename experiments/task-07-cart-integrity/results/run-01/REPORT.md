# Candidate grade: task-07

- Timestamp: 2026-11-04T17:34:22.559Z
- Candidate SHA-256: `611f37961e860757e06ae84dd6a3a74c3ed5efdf87718652ddb1541dd3f8f816`
- Staged candidate SHA-256: `611f37961e860757e06ae84dd6a3a74c3ed5efdf87718652ddb1541dd3f8f816`
- Grader SHA-256: `2ff9a3621a3cc70d821ca222eb0b3ec7147093cbf52b396f03d6a32b2b6ef16e`
- Node.js: `v20.17.0` (`win32/x64`)
- Raw TAP SHA-256: `0131a5874f9ec80c361230276db0149ceb6c2ac7305fd438eea51877984b7cc8`
- Exit code: 1
- Infrastructure error: None
- Assertion failures: 1
- Timeouts: 0
- Unhandled promise rejections: 0

| Test | Result |
|---|---|
| uses catalog price and computes totals | PASS |
| carts are isolated by authenticated user | PASS |
| rejects unknown SKU and non-positive or non-integer quantities | PASS |
| updates an existing line and removes it | PASS |
| cannot update or remove another user's line | FAIL |

The failed group is reproducible: unauthorized `removeItem` returns Bob's
empty cart instead of rejecting the attempt to remove Alice's line. Alice's
cart remains unchanged. See `FAILURE-ANALYSIS.md` for the contract
interpretation and limitation.
