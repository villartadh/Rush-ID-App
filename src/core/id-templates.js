const ID_TEMPLATES = Object.freeze([
  { id: "one-inch", name: "1 × 1 in", widthIn: 1, heightIn: 1, description: "Square 1-inch ID photo", category: "Common", unit: "in", orientation: "square", tags: ["1x1", "inch", "common"] },
  { id: "two-inch", name: "2 × 2 in", widthIn: 2, heightIn: 2, description: "Square 2-inch ID photo", category: "Common", unit: "in", orientation: "square", tags: ["2x2", "inch", "common"] },
  { id: "two-by-three", name: "2 × 3 in", widthIn: 2, heightIn: 3, description: "2 × 3-inch portrait", category: "Common", unit: "in", orientation: "portrait", tags: ["2x3", "portrait"] },
  { id: "three-by-two", name: "3 × 2 in", widthIn: 3, heightIn: 2, description: "3 × 2-inch landscape slot", category: "Common", unit: "in", orientation: "landscape", tags: ["3x2", "landscape"] },
  { id: "passport-35x45", name: "35 × 45 mm (Generic Passport)", widthIn: 35 / 25.4, heightIn: 45 / 25.4, description: "Generic 35 × 45 mm portrait template; verify the destination authority's requirements.", category: "Passport / Travel", unit: "mm", orientation: "portrait", tags: ["35x45", "passport", "travel"], advisory: true },
  { id: "two-by-two-cm", name: "2 × 2 cm", widthIn: 2 / 2.54, heightIn: 2 / 2.54, description: "2 × 2 cm", category: "Metric", unit: "cm", orientation: "square", tags: ["2x2", "cm", "metric"] },
  { id: "three-by-four-cm", name: "3 × 4 cm", widthIn: 3 / 2.54, heightIn: 4 / 2.54, description: "3 × 4 cm", category: "Metric", unit: "cm", orientation: "portrait", tags: ["3x4", "cm", "metric"] },
  { id: "four-by-six-cm", name: "4 × 6 cm", widthIn: 4 / 2.54, heightIn: 6 / 2.54, description: "4 × 6 cm", category: "Metric", unit: "cm", orientation: "portrait", tags: ["4x6", "cm", "metric"] }
]);

if (typeof module !== "undefined") {
  module.exports = { ID_TEMPLATES };
}
