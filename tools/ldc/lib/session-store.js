const fs = require('fs');
const path = require('path');
const { ensureDir, safeId, writeJsonAtomic } = require('./utils');

const SENSITIVE_FIELDS = new Set([
  'value', 'text', 'typedValue', 'clipboard', 'password', 'secret', 'token', 'apiKey',
  'filePath', 'customerName', 'customerId', 'photoData', 'imageData'
]);

function sanitizeInteraction(input = {}) {
  const output = {};
  for (const [key, value] of Object.entries(input)) {
    if (SENSITIVE_FIELDS.has(key)) {
      output[key] = '<REDACTED>';
      continue;
    }
    if (key === 'key') {
      const safeKeys = new Set(['Escape', 'Tab', 'Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', ' ']);
      output[key] = safeKeys.has(String(value)) ? String(value) : '<PRINTABLE-KEY-REDACTED>';
      continue;
    }
    if (value && typeof value === 'object' && !Array.isArray(value)) output[key] = sanitizeInteraction(value);
    else output[key] = value;
  }
  return output;
}

class SessionStore {
  constructor(rootDir, metadata = {}) {
    this.rootDir = ensureDir(rootDir);
    this.sessionId = metadata.sessionId || safeId('LDC');
    this.dir = ensureDir(path.join(this.rootDir, this.sessionId));
    this.commandDir = ensureDir(path.join(this.dir, 'commands'));
    this.tempDir = ensureDir(path.join(this.dir, 'temp'));
    this.interactionPath = path.join(this.dir, 'interactions.ndjson');
    this.manifestPath = path.join(this.dir, 'manifest.json');
    this.startedAt = new Date().toISOString();
    this.manifest = {
      schemaVersion: 2,
      sessionId: this.sessionId,
      project: 'Rush ID Maker',
      release: metadata.release || 'unknown',
      baseline: metadata.baseline || '0.12.101',
      startedAt: this.startedAt,
      finishedAt: null,
      status: 'ACTIVE',
      evidencePolicy: {
        printableKeys: 'redacted',
        typedValues: 'redacted',
        clipboard: 'not-captured',
        images: 'captured-only-in-isolated-automatic-test-session; visual-review-required-before-support-archive',
        secrets: 'redacted-or-blocked'
      },
      sources: {
        interactions: { status: 'captured', file: 'interactions.ndjson' },
        gateReport: { status: 'pending', file: 'gate-report.json' },
        commandLogs: { status: 'captured', directory: 'commands/' },
        screenshots: { status: 'pending', reason: 'Live Playwright journey not yet run.' },
        playwrightTrace: { status: 'pending', reason: 'Live Playwright journey not yet run.' },
        video: { status: 'not applicable', reason: 'Automatic Test Gate uses Playwright trace screencast + per-step screenshots.' },
        automationInteractions: { status: 'pending', file: 'automation/interactions.ndjson' },
        appRuntime: { status: 'pending', directory: 'automation/app-runtime/' },
        printPdf: { status: 'pending', directory: 'automation/print-pdf/', reason: 'Live Print-to-PDF regression not yet run.' }
      }
    };
    this.saveManifest();
  }

  saveManifest() {
    writeJsonAtomic(this.manifestPath, this.manifest);
  }

  recordInteraction(event = {}) {
    const safe = sanitizeInteraction({
      timestamp: new Date().toISOString(),
      sessionId: this.sessionId,
      ...event
    });
    fs.appendFileSync(this.interactionPath, `${JSON.stringify(safe)}\n`, 'utf8');
    return safe;
  }

  setSource(name, value) {
    this.manifest.sources[name] = value;
    this.saveManifest();
  }

  finish(status) {
    this.manifest.status = status;
    this.manifest.finishedAt = new Date().toISOString();
    this.saveManifest();
  }
}

module.exports = { SessionStore, sanitizeInteraction };
