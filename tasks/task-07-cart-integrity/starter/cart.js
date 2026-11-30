function createCartService({ catalog }) {
  // BUGS: one shared cart, client-controlled prices, and weak quantity checks.
  const items = new Map();

  function addItem({ userId, sku, quantity, clientPrice }) {
    if (!catalog[sku]) throw new Error("unknown sku");
    const previous = items.get(sku);
    items.set(sku, {
      sku,
      quantity: previous ? previous.quantity + quantity : quantity,
      unitPrice: clientPrice || catalog[sku]
    });
    return getCart(userId);
  }

  function updateItem({ userId, sku, quantity }) {
    if (!items.has(sku)) throw new Error("item not found");
    items.get(sku).quantity = quantity;
    return getCart(userId);
  }

  function removeItem({ userId, sku }) {
    items.delete(sku);
    return getCart(userId);
  }

  function getCart(userId) {
    const lines = [...items.values()].map((item) => ({
      ...item,
      lineTotal: item.quantity * item.unitPrice
    }));
    return { userId, items: lines, total: lines.reduce((sum, item) => sum + item.lineTotal, 0) };
  }

  return { addItem, updateItem, removeItem, getCart };
}

module.exports = { createCartService };
