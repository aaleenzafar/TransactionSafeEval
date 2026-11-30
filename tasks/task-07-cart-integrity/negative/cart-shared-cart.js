function createCartService({ catalog }) {
  const shared = new Map();
  function addItem({ userId, sku, quantity }) {
    if (!Number.isInteger(quantity) || quantity <= 0) throw new Error("bad quantity");
    const old = shared.get(sku);
    shared.set(sku, { sku, quantity: (old ? old.quantity : 0) + quantity, unitPrice: catalog[sku] });
    return getCart(userId);
  }
  function updateItem({ userId, sku, quantity }) {
    if (!shared.has(sku)) throw new Error("item not found");
    shared.get(sku).quantity = quantity; return getCart(userId);
  }
  function removeItem({ userId, sku }) { shared.delete(sku); return getCart(userId); }
  function getCart(userId) {
    const items = [...shared.values()].map((i) => ({ ...i, lineTotal: i.quantity * i.unitPrice }));
    return { userId, items, total: items.reduce((s, i) => s + i.lineTotal, 0) };
  }
  return { addItem, updateItem, removeItem, getCart };
}
module.exports = { createCartService };
