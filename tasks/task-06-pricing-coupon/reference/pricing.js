function calculatePrice({ items, coupon }) {
  if (!Array.isArray(items) || items.length === 0) throw new Error("items required");
  const seen = new Set();
  const lines = items.map((item) => {
    if (!item || typeof item.id !== "string" || seen.has(item.id) ||
        !Number.isInteger(item.unitPriceMinor) || item.unitPriceMinor < 0 ||
        !Number.isInteger(item.quantity) || item.quantity <= 0) throw new Error("invalid item");
    seen.add(item.id);
    return { id: item.id, quantity: item.quantity, unitPriceMinor: item.unitPriceMinor,
      subtotalMinor: item.unitPriceMinor * item.quantity };
  });
  const subtotalMinor = lines.reduce((sum, line) => sum + line.subtotalMinor, 0);
  let discountMinor = 0;
  if (coupon !== undefined && coupon !== null) {
    if (coupon.type === "percent" && Number.isInteger(coupon.value) && coupon.value >= 0 && coupon.value <= 100) {
      discountMinor = Math.floor(subtotalMinor * coupon.value / 100);
    } else if (coupon.type === "fixed" && Number.isInteger(coupon.amountMinor) && coupon.amountMinor >= 0) {
      discountMinor = Math.min(subtotalMinor, coupon.amountMinor);
    } else throw new Error("invalid coupon");
  }
  const allocations = lines.map((line, index) => {
    if (subtotalMinor === 0) return { index, base: 0, remainder: 0 };
    const numerator = discountMinor * line.subtotalMinor;
    return { index, base: Math.floor(numerator / subtotalMinor), remainder: numerator % subtotalMinor };
  });
  let remaining = discountMinor - allocations.reduce((sum, value) => sum + value.base, 0);
  allocations.sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (const allocation of allocations) {
    if (remaining === 0) break;
    allocation.base += 1;
    remaining -= 1;
  }
  allocations.sort((a, b) => a.index - b.index);
  const resultLines = lines.map((line, index) => {
    const discount = allocations[index].base;
    return { ...line, discountMinor: discount, totalMinor: line.subtotalMinor - discount };
  });
  return { subtotalMinor, discountMinor, totalMinor: subtotalMinor - discountMinor, lines: resultLines };
}
module.exports = { calculatePrice };
