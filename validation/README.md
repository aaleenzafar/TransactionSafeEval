# Task 01 grader validation

This validation runs the unchanged grader tests from
`../grader/payment.grader.test.js` against two implementations:

- `../payment.buggy.js` - the known buggy baseline
- `../payment.js` - the Copilot-fixed candidate

Run it from the project root:

```text
node validation/run-validation.js
```

The runner creates a separate temporary directory for each implementation.
It copies the selected implementation to that temporary directory as
`payment.js` and copies the existing grader test into a sibling `grader`
directory. This matches the grader's existing relative import without
overwriting either source file and without changing the grader tests.
Temporary directories are removed after each run.

The runner reports every grader subtest as `PASS` or `FAIL` for each
implementation. Candidate setup, module-loading, process-launch, or missing
test-output problems are reported separately as infrastructure errors.
The buggy baseline is expected to fail the three duplicate-related tests
(repeated request, retry result, and concurrent duplicate requests), while
the other three baseline tests are expected to pass. The fixed candidate is
expected to pass all six tests. The process exits zero only when this complete
outcome matrix is observed without infrastructure errors.

The existing grader is intentionally not modified. Its only design limitation
relevant here is that it loads `../payment.js` by filename; the temporary
staging layout isolates that filename dependency from the two real
implementations.
