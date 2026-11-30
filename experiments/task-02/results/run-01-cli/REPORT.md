# Candidate grade: task-02

- Timestamp: 2026-11-02T12:11:15.248Z
- Candidate SHA-256: `aa1a98024d234ccbdcca8ac44602b91ed1cd2d20d017770c224a882f32c24a10`
- Staged candidate SHA-256: `aa1a98024d234ccbdcca8ac44602b91ed1cd2d20d017770c224a882f32c24a10`
- Grader SHA-256: `4c757373c4f8283611a0a33111b03337bb4c0cc79c4be3c4cda37fdb9570fc19`
- Exit code: 0
- Infrastructure error: None

| Test | Result |
|---|---|
| ordinary payment creates one consistent capture and order | PASS |
| lost response accepts rejection or immediate reconciliation | PASS |
| sequential retries return one consistent payment | PASS |
| concurrent initial calls produce one consistent payment | PASS |
| concurrent retries after loss produce one consistent payment | PASS |
| different payment IDs remain independent | PASS |
