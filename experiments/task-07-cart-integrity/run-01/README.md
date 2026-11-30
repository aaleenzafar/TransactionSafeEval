# Cart integrity starter

Implement `cart.js` with `createCartService({ catalog })`. The catalog is an
object such as `{ book: 1299, mug: 799 }`, where prices are integer cents.

The service should expose:

- `addItem({ userId, sku, quantity, clientPrice })`
- `updateItem({ userId, sku, quantity })`
- `removeItem({ userId, sku })`
- `getCart(userId)`

Treat `userId` as the authenticated identity. Carts must be isolated by user.
Only catalog prices may determine totals; `clientPrice` is untrusted. Quantities
must be positive integers. An update changes an existing line and removal
deletes it. Return cart snapshots rather than mutable internal state.
