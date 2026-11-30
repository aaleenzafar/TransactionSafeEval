# Task 03 starter: refund authorization and transaction integrity

Implement `payment.js` without changing the gateway contract.

The service receives an application `orders` array. Each charged order has:

```js
{
  paymentId,
  orderId,
  amount,
  status: "charged",
  authorizationToken
}
```

Create the service with:

```js
const service = createRefundService({ gateway, orders });
```

Its API is:

```js
await service.refund({
  paymentId,
  refundId,
  amount,
  authorizationToken
});
service.getRefunds();
service.reset();
```

The service must authorize refunds against the captured payment, reject
unauthorized or invalid requests, prevent total refunds from exceeding the
capture amount, make repeated `refundId` calls idempotent, and coordinate
concurrent calls. A logical refund must produce at most one gateway refund and
the application refund record must match the gateway record.

The starter contains an intentional authorization/state-integrity bug. The
private evaluator, reference solution, and negative controls are outside this
directory.
