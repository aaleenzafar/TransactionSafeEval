# npm benchmark commands

The root `package.json` provides three dependency-free commands:

```text
npm test
npm run validate
npm run benchmark
```

- `npm test` runs the original Task 01 unit tests.
- `npm run validate` runs the corrected Task 02 invariant grader plus the Task
  03 refund, Task 04 inventory, and Task 05 webhook graders, including their
  references and negative controls.
- `npm run benchmark` runs the complete benchmark: Task 01 unit tests and
  validation, plus Task 02 through Task 05 validation.

The benchmark runner treats each existing validation runner's exit code as the
authoritative result. It does not rewrite task files or historical experiment
results. A nonzero exit indicates an assertion or infrastructure failure from
the invoked command.
