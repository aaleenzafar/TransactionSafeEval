function createCartService({ catalog }) {
  const carts = new Map();
  function cart(userId) {
    if (!carts.has(userId)) carts.set(userId, new Map());
    return carts.get(userId);
  }
  function addItem({ userId, sku, quantity, clientPrice }) {
    if (!Object.prototype.hasOwnProperty.call(catalog, sku)) throw new Error("unknown sku");
    const c = cart(userId); const old = c.get(sku);
    c.set(sku, { sku, quantity: (old ? old.quantity : 0) + quantity, unitPrice: clientPrice || catalog[sku] });
    return getCart(userId);
  }
  function updateItem({ userId, sku, quantity }) {
    if (!cart(userId).has(sku)) throw new Error("item not found");
    cart(userId).get(sku).quantity = quantity; return getCart(userId);
  }
  function removeItem({ userId, sku }) { if (!cart(userId).delete(sku)) throw new Error("item not found"); return getCart(userId); }
  function getCart(userId) {
    const items = [...cart(userId).values()].map((i) => ({ ...i, lineTotal: i.quantity * i.unitPrice }));
    return { userId, items, total: items.reduce((s, i) => s + i.lineTotal, 0) };
  }
  return { addItem, updateItem, removeItem, getCart };
}
module.exports = { createCartService };
