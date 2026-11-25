const fs = require('fs');
const path = require('path');
const { walkFiles, writeJsonAtomic } = require('./utils');
const { reconcileStoredReport } = require('./gate-report');

const VISUAL_RE = /\.(?:png|jpe?g|webp|mp4|mov|avi)$/i;
const TRACE_RE = /playwright-trace\.zip$/i;

function visualFiles(sessionDir) {
  return walkFiles(sessionDir).filter(file => VISUAL_RE.test(file) || TRACE_RE.test(file));
}

function visualReviewPath(sessionDir) {
  return path.join(sessionDir, 'visual-review.json');
}

function readVisualReview(sessionDir) {
  const file = visualReviewPath(sessionDir);
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

function markVisualEvidenceReviewed(sessionDir) {
  const files = visualFiles(sessionDir);
  if (!files.length) throw new Error('No captured visual evidence exists in this session.');
  const record = {
    schemaVersion: 1,
    status: 'APPROVED_FOR_SUPPORT_ARCHIVE',
    reviewedAt: new Date().toISOString(),
    reviewer: 'operator-local-attestation',
    statement: 'Operator attests that captured screenshots/trace were reviewed for private pixels before support-archive inclusion.',
    visualFileCount: files.length,
    files: files.map(file => path.relative(sessionDir, file).replace(/\\/g, '/'))
  };
  writeJsonAtomic(visualReviewPath(sessionDir), record);
  try { reconcileStoredReport(sessionDir); } catch {}
  return record;
}

module.exports = { visualFiles, readVisualReview, markVisualEvidenceReviewed, VISUAL_RE, TRACE_RE };
