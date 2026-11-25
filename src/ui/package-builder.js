function addPackageItem(items, width, height, quantity) {
  const w = Number(width);
  const h = Number(height);
  const q = Math.floor(Number(quantity));

  if (!(w > 0 && h > 0 && q > 0)) {
    throw new Error("Width, height, and quantity must be positive.");
  }

  const existing = items.find(
    item => Math.abs(item.width - w) < 1e-8 && Math.abs(item.height - h) < 1e-8
  );

  if (existing) {
    existing.quantity += q;
  } else {
    items.push({ width: w, height: h, quantity: q });
  }
}

module.exports = { addPackageItem };
