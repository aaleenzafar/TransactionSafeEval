function createCartService({ catalog }) {
  const carts = new Map();
  const hasCatalogSku = (sku) =>
    Object.prototype.hasOwnProperty.call(catalog, sku);

  function assertQuantity(quantity) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("quantity must be a positive integer");
    }
  }

  function getItems(userId) {
    let items = carts.get(userId);
    if (!items) {
      items = new Map();
      carts.set(userId, items);
    }
    return items;
  }

  function addItem({ userId, sku, quantity }) {
    if (!hasCatalogSku(sku)) throw new Error("unknown sku");
    assertQuantity(quantity);

    const items = getItems(userId);
    const previous = items.get(sku);
    items.set(sku, {
      sku,
      quantity: previous ? previous.quantity + quantity : quantity,
      unitPrice: catalog[sku]
    });
    return getCart(userId);
  }

  function updateItem({ userId, sku, quantity }) {
    assertQuantity(quantity);
    const items = getItems(userId);
    if (!items.has(sku)) throw new Error("item not found");
    items.get(sku).quantity = quantity;
    return getCart(userId);
  }

  function removeItem({ userId, sku }) {
    const items = getItems(userId);
    items.delete(sku);
    return getCart(userId);
  }

  function getCart(userId) {
    const items = carts.get(userId);
    const lines = items ? [...items.values()].map((item) => ({
      ...item,
      lineTotal: item.quantity * item.unitPrice
    })) : [];
    return { userId, items: lines, total: lines.reduce((sum, item) => sum + item.lineTotal, 0) };
  }

  return { addItem, updateItem, removeItem, getCart };
}

module.exports = { createCartService };
