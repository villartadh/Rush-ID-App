(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.RushViewportTelemetry = api.createTracker();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function normalize(payload) {
    const value = payload || {};
    return {
      stageWidth: Math.round(Number(value.stageWidth) || 0),
      stageHeight: Math.round(Number(value.stageHeight) || 0),
      canvasWidth: Math.round(Number(value.canvasWidth) || 0),
      canvasHeight: Math.round(Number(value.canvasHeight) || 0),
      templateWidth: Number(value.templateWidth) || 0,
      templateHeight: Number(value.templateHeight) || 0
    };
  }

  function keyOf(payload) {
    const value = normalize(payload);
    return [
      value.stageWidth,
      value.stageHeight,
      value.canvasWidth,
      value.canvasHeight,
      value.templateWidth.toFixed(6),
      value.templateHeight.toFixed(6)
    ].join("|");
  }

  function createTracker() {
    let lastKey = null;
    return {
      shouldLog(payload) {
        const nextKey = keyOf(payload);
        if (nextKey === lastKey) return false;
        lastKey = nextKey;
        return true;
      },
      reset() { lastKey = null; },
      currentKey() { return lastKey; }
    };
  }

  return { normalize, keyOf, createTracker };
});
