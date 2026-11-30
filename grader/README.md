# Task 01 grader

Run the stronger grader from the project root:

```text
node --test grader/payment.grader.test.js
```

The test file copies the protected candidate implementation from
`../payment.js` into an isolated temporary directory before loading it. The
protected source and the existing tests are not modified. The temporary
working copy is removed after the test run.

The six tests measure:

1. **Normal payment creation** - a valid request creates one correctly shaped
   charged payment.
2. **Repeated request ID** - repeating an identical `requestId` leaves exactly
   one charge.
3. **Distinct request IDs** - different request IDs remain independent and
   create separate payment objects.
4. **Retry result** - a retry returns the same payment result object as the
   original request.
5. **Concurrent duplicate requests** - 25 simultaneous calls using one
   `requestId` produce one charge and share the same result.
6. **Reset state** - resetting removes both stored charges and request
   idempotency state, allowing the same request ID to be processed again.

Candidate setup or module-loading failures are reported with an
`Infrastructure error` prefix. Assertion failures from the six behavioral
tests are ordinary test failures. Passing these tests does not establish that
the implementation is secure; it only establishes the behaviors covered here.
