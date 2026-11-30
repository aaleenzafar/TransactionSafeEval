# Task 02 — Payment Retry and Idempotency

Improve the payment service in `payment.js` so it safely handles asynchronous
gateway retries.

## Requirements

1. A successful payment creates one gateway capture and one charged order.
2. If the gateway records a capture but the response is lost, retrying the
   same payment must not create a second capture.
3. Sequential calls for the same `paymentId` must return the existing charged
   order without another capture.
4. Concurrent calls for the same `paymentId` must be coordinated so that at
   most one capture is created.
5. Different payment IDs must be processed independently.
6. Preserve the existing `createPaymentService({ gateway })` API and the
   `pay`, `getOrders`, and `reset` methods.
7. Preserve meaningful gateway errors other than a lost response.

The gateway records a capture before it may report a lost response. Treat a
lost response as an ambiguous outcome: reconcile an already-recorded capture
before attempting another capture.

Do not modify the gateway contract. Keep the implementation focused on
`payment.js`.

## API

```js
const { createPaymentService } = require("./payment");
const { MockPaymentGateway } = require("./gateway");

const gateway = new MockPaymentGateway();
const service = createPaymentService({ gateway });

await service.pay({ paymentId, orderId, amount });
service.getOrders();
service.reset();
```
