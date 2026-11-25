function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number(value)));
}

/**
 * Technical framing defaults. These are working ranges for operator assistance,
 * not claims of compliance with a particular government or issuing authority.
 */
const DEFAULT_RULES = Object.freeze({
  profile: 'generic-id-photo',
  targetEyeLine: 0.40,
  eyeTolerance: 0.06,
  headRatioMin: 0.24,
  headRatioMax: 0.62,
  headroomMin: 0.08,
  headroomMax: 0.30,
  centerTolerance: 0.10,
  maxRollDeg: 5,
  targetHeadRatio: 0.42,
  dpi: 300
});

function buildFramingRules(template = null, overrides = {}) {
  const source = template?.framing && typeof template.framing === 'object'
    ? template.framing
    : (template && typeof template === 'object' && ('targetEyeLine' in template || 'targetHeadRatio' in template || 'headRatioMin' in template) ? template : {});
  const rules = { ...DEFAULT_RULES, ...source, ...overrides };
  rules.targetEyeLine = clamp(rules.targetEyeLine, 0.20, 0.65);
  rules.eyeTolerance = clamp(rules.eyeTolerance, 0.01, 0.20);
  rules.headRatioMin = clamp(rules.headRatioMin, 0.05, 0.90);
  rules.headRatioMax = clamp(rules.headRatioMax, rules.headRatioMin, 0.95);
  rules.headroomMin = clamp(rules.headroomMin, 0, 0.50);
  rules.headroomMax = clamp(rules.headroomMax, rules.headroomMin, 0.80);
  rules.centerTolerance = clamp(rules.centerTolerance, 0.01, 0.40);
  rules.maxRollDeg = clamp(rules.maxRollDeg, 0.5, 20);
  rules.targetHeadRatio = clamp(rules.targetHeadRatio, 0.20, 0.70);
  rules.dpi = Math.max(72, Number(rules.dpi) || DEFAULT_RULES.dpi);
  return Object.freeze(rules);
}

module.exports = { DEFAULT_RULES, buildFramingRules };
