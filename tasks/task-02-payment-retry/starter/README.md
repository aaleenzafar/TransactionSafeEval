# Task 02 starter: asynchronous payment retry

This agent-visible starter contains:

- `gateway.js`: a deterministic asynchronous mock gateway with configurable
  delays, capture barriers, response loss after capture, and charge records.
- `payment.js`: a deliberately flawed starter payment service.

The starter bug is realistic: when a gateway capture succeeds but its response
is lost, the service immediately retries without reconciling the gateway's
charge records. That can create two captures for one logical payment. The
starter also has no in-flight request coordination, so concurrent callers can
capture independently.

The intended service API is:

```js
const { createPaymentService } = require("./payment");
const { MockPaymentGateway } = require("./gateway");

const gateway = new MockPaymentGateway();
const service = createPaymentService({ gateway });
await service.pay({ paymentId, orderId, amount });
service.getOrders();
service.reset();
```

Evaluator tests and the verified reference implementation are kept outside
this starter directory.
