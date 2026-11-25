const { packPackage } = require('../layout/layout-engine.js');
class LayoutEngine {
  pack(items, options) { return packPackage(items, options); }
}
module.exports = { LayoutEngine };
