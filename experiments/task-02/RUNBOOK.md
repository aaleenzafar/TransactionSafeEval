# Task 02 Experiment Runbook

This directory prepares `run-01` for one fresh AI coding-agent evaluation.
The model must receive only the contents of `run-01`; do not provide the
repository's evaluator, reference implementation, negative controls, or
validation scripts.

## Start a fresh session

1. Create a new coding-agent session with
   `experiments/task-02/run-01` as its working directory.
2. Give the agent the task in `run-01/README.md`.
3. Ask it to implement the task in `run-01/payment.js`.
4. Do not run the model from this preparation step.
5. Preserve the agent's resulting `payment.js` and session transcript as the
   experiment output. Do not copy private evaluator files into the workspace.

The workspace already contains the agent-visible starter files. A fresh
session should not inherit context from another attempt.

## Private grading procedure

After the agent session is complete, grade its resulting `payment.js` using
the repository-maintainer evaluator and validation workflow outside
`run-01`. Keep evaluator tests, reference solutions, negative controls,
expected answers, and validation output private from the agent.

Record only the private grade and any infrastructure errors. Do not add those
results to `run-01`.

## Isolation checks

Before handing off the workspace, confirm that `run-01` contains only:

- `README.md`
- `gateway.js`
- `payment.js`

Also confirm that no file in `run-01` mentions an evaluator, reference,
negative control, validation directory, or a path outside `run-01`.
