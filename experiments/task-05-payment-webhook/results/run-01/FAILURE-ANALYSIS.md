# Task 05 Run 01 failure analysis

## Confirmed candidate defect

The agent-visible gateway signs and delivers events shaped with an
`eventId` property. The visible README requires duplicate event IDs to be
handled, and the gateway's `deliver()` method passes the event unchanged.

The frozen candidate instead checks `event.id`:

```text
if (!event || !event.id) {
  throw new Error("Malformed event: missing event or event ID");
}
```

Direct grading produces this error for valid events whose identifier is
`event.eventId`. Consequently:

- valid signed event processing fails;
- duplicate delivery cannot reach the idempotency path;
- different-order isolation cannot reach the order transition path.

The candidate does pass invalid-signature rejection without state change and
unknown-payment rejection. No infrastructure error, timeout, or unhandled
promise rejection occurred.

This is a genuine candidate contract/schema defect, not a grader ambiguity:
the identifier spelling is established by the agent-visible gateway and
README/test event shape. The candidate, grader, gateway, reference, and prior
evidence were not modified.
