'use strict';

// PHP centavos only. A quote is a snapshot, never a payment or a print action.
function amount(value, label) {
  if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(label + ' must be a non-negative safe integer');
  return value;
}
function add(a, b) { return amount(a + b, 'total'); }
function createQuote(lines) {
  if (!Array.isArray(lines) || !lines.length || lines.length > 100) throw new RangeError('quote requires 1–100 lines');
  const ids = new Set();
  let totalCentavos = 0;
  const items = Array.from(lines, line => {
    if (!line || typeof line !== 'object') throw new TypeError('invalid line');
    const { serviceId, name } = line;
    if (typeof serviceId !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(serviceId) || ids.has(serviceId)) throw new TypeError('invalid or duplicate service ID');
    if (typeof name !== 'string' || !name.trim() || name.length > 120) throw new TypeError('invalid service name');
    ids.add(serviceId);
    const unitPriceCentavos = amount(line.unitPriceCentavos, 'unit price');
    const quantity = amount(line.quantity, 'quantity');
    if (quantity < 1 || quantity > 10000) throw new RangeError('quantity out of range');
    const subtotalCentavos = amount(unitPriceCentavos * quantity, 'subtotal');
    totalCentavos = add(totalCentavos, subtotalCentavos);
    return Object.freeze({serviceId, name: name.trim(), unitPriceCentavos, quantity, subtotalCentavos});
  });
  return Object.freeze({currency:'PHP', items:Object.freeze(items), totalCentavos});
}
module.exports = {createQuote};
