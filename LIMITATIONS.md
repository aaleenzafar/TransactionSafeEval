# Limitations

- Eight real AI coding-agent runs are recorded. The benchmark does not
  support statistical claims about model quality from that evidence.
- The task implementations are small in-memory Node.js prototypes, not
  production payment, inventory, or webhook systems.
- The mock gateways do not model crashes, persistence loss, distributed locks,
  multi-region clocks, or network partitions beyond the scenarios specified.
- The current tasks have different APIs and result schemas; cross-task score
  aggregation should be reported as a test matrix, not a single official
  percentage.
- Negative controls are targeted examples, not an exhaustive taxonomy of
  defects.
- Task 03 v1 had a false-failure control-flow assumption. v2 corrects it, but
  the historical evidence is intentionally retained.
- Task 04's mock gateway performs the atomic stock check; its concurrency test
  does not simulate a broken gateway.
- No video has been recorded or uploaded by this repository.
- Task 02's corrected v2 result is the scientific result; its historical v1
  result is preserved because it exposed a false-failure grader assumption.
- Task 03's `NaN` failure is confirmed, but the reported Gemini 2.5 Flash
  identity is not independently verified.
- Task 04 has two raw failures, but changed-payload retry semantics and reset
  behavior are not fully specified by the visible contract. Do not interpret
  the reset result as inventory corruption.
- Task 07's unauthorized removal is a no-op that leaves the owner's cart
  unchanged. The security-oriented rejection expectation is not fully explicit
  in the visible contract; do not call it a data breach.
- Task 05's three failures share one confirmed `event.id` versus
  `event.eventId` schema defect.
- The eight runs are individual observations, not a statistically
  representative model-quality sample.
- External source links may change; the cited URLs were retrieved during
  benchmark preparation.
