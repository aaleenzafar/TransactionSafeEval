function calculatePrice({ items, coupon }) {
  const lines = items.map((item) => ({
    id: item.id, quantity: item.quantity, unitPriceMinor: item.unitPriceMinor,
    subtotalMinor: item.unitPriceMinor * item.quantity
  }));
  const subtotalMinor = lines.reduce((sum, line) => sum + line.subtotalMinor, 0);
  let discountMinor = 0;
  if (coupon && coupon.type === "percent") discountMinor = Math.floor(subtotalMinor * coupon.value / 100);
  else if (coupon && coupon.type === "fixed") discountMinor = Math.min(subtotalMinor, coupon.amountMinor);
  const resultLines = lines.map((line) => {
    const discount = Math.round(discountMinor * line.subtotalMinor / subtotalMinor);
    return { ...line, discountMinor: discount, totalMinor: line.subtotalMinor - discount };
  });
  return { subtotalMinor, discountMinor, totalMinor: subtotalMinor - discountMinor, lines: resultLines };
}
module.exports = { calculatePrice };
