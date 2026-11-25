const path = require('path');
const fs = require('fs');
const { createSupportArchive } = require('./lib/support-archive');
const { ROOT } = require('./lib/protected-contracts');

const sessionId = process.argv[2];
if (!sessionId) {
  console.error('Usage: node tools/ldc/support-archive-cli.js <session-id>');
  process.exit(2);
}
const sessionDir = path.join(ROOT, '.ldc', 'sessions', sessionId);
if (!fs.existsSync(sessionDir)) {
  console.error(`Session not found: ${sessionId}`);
  process.exit(2);
}
try {
  const result = createSupportArchive(sessionDir, path.join(ROOT, '.ldc', 'support'));
  console.log(`PASS: ${result.outputPath}`);
  console.log(`SHA256: ${result.sha256}`);
} catch (error) {
  console.error(`BLOCKED: ${error.message}`);
  if (error.findings) console.error(JSON.stringify(error.findings, null, 2));
  process.exit(1);
}
