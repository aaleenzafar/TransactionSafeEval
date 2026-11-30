const crypto = require("node:crypto");

class MockWebhookGateway {
  constructor({ secret = "WEBHOOK-SECRET" } = {}) {
    this.secret = secret;
  }
  sign(event) {
    return crypto.createHmac("sha256", this.secret).update(JSON.stringify(event)).digest("hex");
  }
  deliver(event, handler, { duplicate = false } = {}) {
    const signature = this.sign(event);
    const deliveries = [handler({ event, signature })];
    if (duplicate) deliveries.push(handler({ event, signature }));
    return Promise.all(deliveries);
  }
}
module.exports = { MockWebhookGateway };
