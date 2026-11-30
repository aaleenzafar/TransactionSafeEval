function calculatePrice({ items, coupon }) {
  if (!Array.isArray(items) || items.length === 0) throw new Error("items required");
  const seen = new Set();
  const lines = items.map((item) => {
    if (!item || typeof item.id !== "string" || seen.has(item.id)) throw new Error("invalid item");
    seen.add(item.id);
    if (!Number.isInteger(item.unitPriceMinor) || item.unitPriceMinor < 0 ||
        !Number.isInteger(item.quantity) || item.quantity <= 0) throw new Error("invalid item");
    const subtotalMinor = item.unitPriceMinor * item.quantity;
    return { id: item.id, quantity: item.quantity, unitPriceMinor: item.unitPriceMinor, subtotalMinor };
  });
  const subtotalMinor = lines.reduce((sum, line) => sum + line.subtotalMinor, 0);
  let discountMinor = 0;
  if (coupon) {
    if (coupon.type === "percent" && Number.isInteger(coupon.value) && coupon.value >= 0 && coupon.value <= 100) {
      discountMinor = Math.floor(subtotalMinor * coupon.value / 100);
    } else if (coupon.type === "fixed" && Number.isInteger(coupon.amountMinor) && coupon.amountMinor >= 0) {
      discountMinor = Math.min(subtotalMinor, coupon.amountMinor);
    } else {
      throw new Error("invalid coupon");
    }
  }
  // BUG: independently rounding each line neither preserves the order discount
  // nor implements the required largest-remainder allocation.
  const resultLines = lines.map((line) => {
    const discount = Math.round(discountMinor * line.subtotalMinor / subtotalMinor);
    return { ...line, discountMinor: discount, totalMinor: line.subtotalMinor - discount };
  });
  return { subtotalMinor, discountMinor, totalMinor: subtotalMinor - discountMinor, lines: resultLines };
}

module.exports = { calculatePrice };
