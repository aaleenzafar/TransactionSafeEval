# Task 02 — Run 01 private grade

- Timestamp (UTC): 2026-10-31T20:26:18.300Z
- Candidate label: GitHub Copilot Auto — Run 01
- Model identity: GitHub Copilot Auto; underlying model not independently verified
- Command: `node --test <isolated-temp>\evaluator\payment-retry.grader.test.js`
- Process exit code: 1

## Hashes

- Candidate SHA-256: `aa1a98024d234ccbdcca8ac44602b91ed1cd2d20d017770c224a882f32c24a10`
- Staged candidate SHA-256: `aa1a98024d234ccbdcca8ac44602b91ed1cd2d20d017770c224a882f32c24a10`
- Private grader SHA-256: `00343acc3fbaa543d4753a3bc7175d68859d8440d6b567c9babc6f463b472c20`
- Reference SHA-256: `8c64e72148cedb25e09c5ad5ef62ea8ab98da502f1576d63e2fac3330581a362`

The candidate was copied to an isolated temporary runtime as `payment.js`.
The grader received `TASK02_RUNTIME_DIR` pointing to that staged runtime;
the matching candidate/staged hashes verify the grader loaded the candidate
copy rather than the starter or reference implementation.

## Per-test results

| Test | Result |
|---|---|
| ordinary payment creates one gateway capture and one application order | PASS |
| lost response is not converted into a second gateway capture | FAIL |
| sequential retry reconciles a prior lost response | FAIL |
| concurrent retries share one in-flight capture | PASS |
| concurrent retries after a lost response reconcile one capture | FAIL |
| one logical payment produces at most one gateway capture | FAIL |

Summary: **2 passed**, **4 failed**.

## Assertion failures

- lost response is not converted into a second gateway capture
- sequential retry reconciles a prior lost response
- concurrent retries after a lost response reconcile one capture
- one logical payment produces at most one gateway capture

## Infrastructure errors

- None

The candidate was not modified or repaired.
