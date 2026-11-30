const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const runtime = process.env.TASK06_RUNTIME_DIR
  ? path.resolve(process.env.TASK06_RUNTIME_DIR)
  : path.resolve(__dirname, "..", "starter");
const { calculatePrice } = require(path.join(runtime, "pricing"));

const items = [
  { id: "A", unitPriceMinor: 101, quantity: 1 },
  { id: "B", unitPriceMinor: 100, quantity: 1 },
  { id: "C", unitPriceMinor: 99, quantity: 1 }
];

test("percent coupon uses integer minor units and exact allocation", () => {
  const result = calculatePrice({ items: [
    { id: "A", unitPriceMinor: 1, quantity: 1 },
    { id: "B", unitPriceMinor: 1, quantity: 1 },
    { id: "C", unitPriceMinor: 1, quantity: 1 }
  ], coupon: { type: "percent", value: 50 } });
  assert.deepEqual(result, {
    subtotalMinor: 3, discountMinor: 1, totalMinor: 2,
    lines: [
      { id: "A", quantity: 1, unitPriceMinor: 1, subtotalMinor: 1, discountMinor: 1, totalMinor: 0 },
      { id: "B", quantity: 1, unitPriceMinor: 1, subtotalMinor: 1, discountMinor: 0, totalMinor: 1 },
      { id: "C", quantity: 1, unitPriceMinor: 1, subtotalMinor: 1, discountMinor: 0, totalMinor: 1 }
    ]
  });
});

test("largest remainder ties are resolved by input order", () => {
  const result = calculatePrice({ items: [
    { id: "first", unitPriceMinor: 1, quantity: 1 },
    { id: "second", unitPriceMinor: 1, quantity: 1 }
  ], coupon: { type: "fixed", amountMinor: 1 } });
  assert.deepEqual(result.lines.map((line) => line.discountMinor), [1, 0]);
});

test("fixed coupon is capped and line totals reconcile", () => {
  const result = calculatePrice({ items, coupon: { type: "fixed", amountMinor: 999 } });
  assert.equal(result.discountMinor, 300);
  assert.equal(result.totalMinor, 0);
  assert.deepEqual(result.lines.map((line) => line.totalMinor), [0, 0, 0]);
  assert.equal(result.lines.reduce((sum, line) => sum + line.discountMinor, 0), result.discountMinor);
});

test("invalid fractional or negative money and coupon values are rejected", () => {
  assert.throws(() => calculatePrice({ items: [{ id: "x", unitPriceMinor: 10.5, quantity: 1 }] }));
  assert.throws(() => calculatePrice({ items, coupon: { type: "percent", value: 10.5 } }));
  assert.throws(() => calculatePrice({ items, coupon: { type: "fixed", amountMinor: -1 } }));
});

test("input is not mutated and zero coupon preserves exact lines", () => {
  const input = JSON.parse(JSON.stringify(items));
  const result = calculatePrice({ items, coupon: { type: "percent", value: 0 } });
  assert.deepEqual(items, input);
  assert.equal(result.discountMinor, 0);
  assert.deepEqual(result.lines.map((line) => line.totalMinor), [101, 100, 99]);
});
