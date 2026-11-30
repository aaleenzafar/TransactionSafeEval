# Run 01 failed-assertion analysis

This analysis was performed after the private grade and does not modify the
candidate, reference implementation, grader, or existing result artifacts.

## Reproduction

The candidate was loaded directly with the agent-visible gateway in a fresh
Node process:

```text
node -e "<load run-01/gateway.js and run-01/payment.js; execute lost-response scenario>"
```

Observed behavior:

```text
firstCall: resolved
chargesAfterFirst: 1
ordersAfterFirst: 1
concurrentRetries: resolved
sameCapture: true
retryCaptureIds: CAPTURE-1, CAPTURE-1
chargesAfterRetries: 1
ordersAfterRetries: 1
```

The candidate's response-loss handler checks the gateway's recorded captures
and returns a charged application order when it finds the successful capture.
This is the behavior at `payment.js` lines 64-70.

## Classification

| Failed assertion | Actual cause | Evidence |
|---|---|---|
| Lost response is not converted into a second gateway capture | Grader expectation / ambiguous contract, not an observed duplicate-capture defect | The grader requires `service.pay()` to reject `RESPONSE_LOST` at line 35. The candidate instead reconciles the recorded capture and resolves. The reproduction observed one capture and one order. |
| Sequential retry reconciles a prior lost response | Grader expectation / ambiguous contract, not an observed retry defect | The grader first requires rejection at line 45. The candidate has already reconciled and charged the order during the first call, so the precondition fails with “Missing expected rejection.” A later retry returns the existing result without another capture. |
| Concurrent retries after a lost response reconcile one capture | Grader expectation / ambiguous contract, not an observed concurrency defect | The grader requires the initial call to reject at line 72. The candidate resolves that call after reconciliation; the concurrent retry phase is never reached. The direct reproduction showed later calls share `CAPTURE-1`. |
| One logical payment produces at most one gateway capture | Grader expectation / ambiguous contract; the candidate satisfies the stated invariant | The grader again requires rejection at line 87 before checking the count. Because that precondition fails, the count assertion is not executed. The reproduction observed exactly one gateway capture after the initial call and retries. |

## Overall conclusion

All four reported failures have the same immediate cause: the grader encodes
an unstated requirement that the first call must reject with `RESPONSE_LOST`
even when the gateway has already recorded a capture and the service can
reconcile it.

The agent-visible task says to “reconcile an already-recorded capture before
attempting another capture,” but does not specify whether reconciliation must
resolve the original call or leave it rejected for a later retry. The
candidate's immediate-success behavior is a reasonable interpretation of that
ambiguous contract and preserves the key at-most-one-capture invariant.

The private reference intentionally rejects the first lost-response call and
reconciles on a subsequent call, so the grader is aligned with that reference
workflow. However, the four failures cannot be attributed to four independent
AI implementation defects. To make the expected behavior unambiguous, the
task would need to explicitly require the first `pay()` call to reject after a
lost response, or the grader should accept immediate successful reconciliation.

No infrastructure errors occurred during grading or reproduction.
