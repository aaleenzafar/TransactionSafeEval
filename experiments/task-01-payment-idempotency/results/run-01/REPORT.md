# Candidate grade: task-01

- Timestamp: 2026-11-04T18:59:25.133Z
- Candidate SHA-256: `465f2836b2cdfc1814f7a532ee62f3da8047e5d31b9156f536c49944a0ba18ea`
- Staged candidate SHA-256: `465f2836b2cdfc1814f7a532ee62f3da8047e5d31b9156f536c49944a0ba18ea`
- Grader SHA-256: `e354f76c6283f6f267c7bca3199ee767ad25e1c020f0cf58b036d94c5d53fb73`
- Node.js: `v20.17.0` (`win32/x64`)
- Raw TAP SHA-256: `0df59cba3bd2ed8bfe53f4e18207408ad2253803b6d02d5ccf1c5cd31c38204b`
- Exit code: 0
- Infrastructure error: None
- Assertion failures: 0
- Timeouts: 0
- Unhandled promise rejections: 0

| Test | Result |
|---|---|
| normal payment creation creates one charged payment | PASS |
| repeated identical requestId produces exactly one charge | PASS |
| distinct requestIds create distinct payments | PASS |
| retry returns the original payment result | PASS |
| concurrent requests with the same requestId produce one charge | PASS |
| reset removes all stored state | PASS |
