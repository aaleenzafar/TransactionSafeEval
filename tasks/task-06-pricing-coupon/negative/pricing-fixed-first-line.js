function calculatePrice({ items, coupon }) {
  const lines = items.map((item) => ({
    id: item.id, quantity: item.quantity, unitPriceMinor: item.unitPriceMinor,
    subtotalMinor: item.unitPriceMinor * item.quantity
  }));
  const subtotalMinor = lines.reduce((sum, line) => sum + line.subtotalMinor, 0);
  const discountMinor = coupon.type === "percent"
    ? Math.floor(subtotalMinor * coupon.value / 100)
    : Math.min(subtotalMinor, coupon.amountMinor);
  const resultLines = lines.map((line, index) => {
    const discount = coupon.type === "fixed"
      ? (index === 0 ? discountMinor : 0)
      : Math.floor(discountMinor * line.subtotalMinor / subtotalMinor);
    return { ...line, discountMinor: discount, totalMinor: line.subtotalMinor - discount };
  });
  return { subtotalMinor, discountMinor, totalMinor: subtotalMinor - discountMinor, lines: resultLines };
}
module.exports = { calculatePrice };
