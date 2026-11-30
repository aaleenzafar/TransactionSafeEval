# Task 04 Run 01 failure analysis

## Repeated reservation ID

The grader's `repeated reservationId is idempotent` group calls:

1. `R-1`, quantity `1`
2. `R-1`, quantity `99`

The frozen candidate returns the original reservation for an exact retry but
rejects the second call with `reservationId already used`. No second gateway
reservation is created. The visible README says reservations are idempotent
by `reservationId`, while not explicitly defining mismatched-payload retry
semantics. The grader/reference interpretation is that the original result
must be returned for the same ID; this is recorded as a qualified candidate
idempotency defect, with the payload-mismatch ambiguity disclosed.

## Reset behavior

After one successful reservation, the frozen candidate's `reset()` produces:

- application reservations: `[]`
- gateway reservations: `[]`

The private grader expects application reservations to be empty while the
gateway still contains one record. The visible Task 04 README does not
mention `reset()` or whether reset should clear an external gateway. The
candidate's behavior is therefore not counted as a confirmed model failure.
It is an unsupported/ambiguous grader expectation rather than evidence of
inventory corruption.

## Reproduction classification

The other four groups pass, including concurrent stock protection,
account validation, and gateway/application consistency for successful
reservations. There were no infrastructure errors, timeouts, or unhandled
promise rejections. Neither the frozen candidate nor the unchanged grader was
modified.
