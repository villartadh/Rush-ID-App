function parseReleaseIdentity(label) {
  const value = String(label || '').trim();
  const match = value.match(/^v([^\s]+)\s+[—-]\s+(.+)$/);
  return {
    label: value,
    versionToken: match ? `v${match[1]}` : '',
    title: match ? match[2].trim() : ''
  };
}

function effectiveForbiddenValues(values, currentLabel) {
  const identity = parseReleaseIdentity(currentLabel);
  const allowedCurrent = new Set([identity.label, identity.versionToken, identity.title].filter(Boolean));
  return (Array.isArray(values) ? values : [])
    .map(value => String(value))
    .filter(value => value && !allowedCurrent.has(value));
}

function findStaleReleaseText(text, values, currentLabel) {
  const body = String(text || '');
  return effectiveForbiddenValues(values, currentLabel).find(value => body.includes(value)) || null;
}

module.exports = { parseReleaseIdentity, effectiveForbiddenValues, findStaleReleaseText };
