# Task 06: pricing precision and coupon allocation

Implement a deterministic order-pricing function using **integer minor currency
units** (for example, cents). The public starter is in `starter/pricing.js`;
the evaluator, reference, and controls are intentionally separate.

Run the validation with:

```text
node tasks/task-06-pricing-coupon/validation/run-validation.js
```

## Contract

`calculatePrice({ items, coupon })` returns a new object:

```js
{
  subtotalMinor,
  discountMinor,
  totalMinor,
  lines: [{ id, quantity, unitPriceMinor, subtotalMinor, discountMinor, totalMinor }]
}
```

Items are processed in the supplied order and contain a unique string `id`, a
non-negative integer `unitPriceMinor`, and a positive integer `quantity`.
`subtotalMinor` is the sum of each line's integer unit price times quantity.

The coupon is optional. A `percent` coupon has an integer `value` from 0
through 100 and discounts `floor(subtotalMinor * value / 100)`. A `fixed`
coupon has a non-negative integer `amountMinor` and discounts the lesser of
that amount and the subtotal. Invalid coupons or item values must be rejected.
No tax, floating-point currency, stacking, or negative totals are allowed.

The order-level discount is allocated to lines by the largest-remainder method:
each line receives `floor(discount * lineSubtotal / subtotal)`, then remaining
minor units go one at a time to lines with the largest fractional remainder;
ties go to the earlier input line. A line cannot receive more than its
subtotal. Therefore line discounts sum exactly to `discountMinor`, line totals
sum exactly to `totalMinor`, and all returned values are integer minor units.
