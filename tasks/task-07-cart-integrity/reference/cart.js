function createCartService({ catalog }) {
  const carts = new Map();

  function priceFor(sku) {
    if (!Object.prototype.hasOwnProperty.call(catalog, sku)) throw new Error("unknown sku");
    const price = catalog[sku];
    if (!Number.isSafeInteger(price) || price < 0) throw new Error("invalid catalog price");
    return price;
  }

  function quantityFor(quantity) {
    if (!Number.isSafeInteger(quantity) || quantity <= 0) throw new Error("quantity must be a positive integer");
    return quantity;
  }

  function cartFor(userId) {
    if (typeof userId !== "string" || userId.length === 0) throw new Error("userId required");
    if (!carts.has(userId)) carts.set(userId, new Map());
    return carts.get(userId);
  }

  function snapshot(userId) {
    const lines = [...cartFor(userId).values()].map((item) => ({
      sku: item.sku,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.quantity * item.unitPrice
    }));
    return { userId, items: lines, total: lines.reduce((sum, item) => sum + item.lineTotal, 0) };
  }

  function addItem({ userId, sku, quantity }) {
    const cart = cartFor(userId);
    const unitPrice = priceFor(sku);
    const amount = quantityFor(quantity);
    const previous = cart.get(sku);
    cart.set(sku, { sku, quantity: previous ? quantityFor(previous.quantity + amount) : amount, unitPrice });
    return snapshot(userId);
  }

  function updateItem({ userId, sku, quantity }) {
    const cart = cartFor(userId);
    const unitPrice = priceFor(sku);
    const amount = quantityFor(quantity);
    if (!cart.has(sku)) throw new Error("item not found");
    cart.set(sku, { sku, quantity: amount, unitPrice });
    return snapshot(userId);
  }

  function removeItem({ userId, sku }) {
    const cart = cartFor(userId);
    if (!cart.has(sku)) throw new Error("item not found");
    cart.delete(sku);
    return snapshot(userId);
  }

  return { addItem, updateItem, removeItem, getCart: snapshot };
}

module.exports = { createCartService };
