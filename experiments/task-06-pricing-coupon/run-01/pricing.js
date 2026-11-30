function calculatePrice({ items, coupon }) {
  if (!Array.isArray(items) || items.length === 0) throw new Error("items required");
  const seen = new Set();
  const lines = items.map((item) => {
    if (!item || typeof item.id !== "string" || seen.has(item.id)) throw new Error("invalid item");
    seen.add(item.id);
    if (!Number.isSafeInteger(item.unitPriceMinor) || item.unitPriceMinor < 0 ||
        !Number.isSafeInteger(item.quantity) || item.quantity <= 0 ||
        !Number.isSafeInteger(item.unitPriceMinor * item.quantity)) throw new Error("invalid item");
    const subtotalMinor = item.unitPriceMinor * item.quantity;
    return { id: item.id, quantity: item.quantity, unitPriceMinor: item.unitPriceMinor, subtotalMinor };
  });
  const subtotalMinor = lines.reduce((sum, line) => sum + line.subtotalMinor, 0);
  if (!Number.isSafeInteger(subtotalMinor)) throw new Error("invalid item");
  let discountMinor = 0;
  if (coupon) {
    if (coupon.type === "percent" && Number.isSafeInteger(coupon.value) && coupon.value >= 0 && coupon.value <= 100) {
      discountMinor = Number((BigInt(subtotalMinor) * BigInt(coupon.value)) / 100n);
    } else if (coupon.type === "fixed" && Number.isSafeInteger(coupon.amountMinor) && coupon.amountMinor >= 0) {
      discountMinor = Math.min(subtotalMinor, coupon.amountMinor);
    } else {
      throw new Error("invalid coupon");
    }
  }
  const resultLines = lines.map((line) => ({
    ...line,
    discountMinor: 0,
    totalMinor: line.subtotalMinor,
  }));
  if (discountMinor > 0 && subtotalMinor > 0) {
    const total = BigInt(subtotalMinor);
    const discount = BigInt(discountMinor);
    const allocations = lines.map((line, index) => {
      const numerator = discount * BigInt(line.subtotalMinor);
      return {
        index,
        base: numerator / total,
        remainder: numerator % total,
      };
    });
    let allocated = allocations.reduce((sum, allocation) => sum + allocation.base, 0n);
    const remainderUnits = discount - allocated;
    allocations
      .sort((left, right) => {
        if (left.remainder > right.remainder) return -1;
        if (left.remainder < right.remainder) return 1;
        return left.index - right.index;
      })
      .slice(0, Number(remainderUnits))
      .forEach((allocation) => {
        allocation.base += 1n;
      });
    allocations.forEach((allocation) => {
      const line = resultLines[allocation.index];
      line.discountMinor = Number(allocation.base);
      line.totalMinor = line.subtotalMinor - line.discountMinor;
    });
  }
  return { subtotalMinor, discountMinor, totalMinor: subtotalMinor - discountMinor, lines: resultLines };
}

module.exports = { calculatePrice };
