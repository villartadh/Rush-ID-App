const fs = require('fs');
const path = require('path');
const assert = require('assert');

const renderer = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer.js'), 'utf8');
const pkg = require('../package.json');

assert(/^0\.12\.(5[6-9]|[6-9]\d|\d{3,})$/.test(pkg.version), 'v0.12.56+ package version expected');
assert(renderer.includes('class JobPersistenceCoordinator'), 'renderer must define a persistence coordinator');
assert(renderer.includes('CUSTOMER_PERSIST_DEBOUNCE_MS = 650'), 'customer persistence must use an explicit debounce window');
assert(renderer.includes("jobPersistence.schedule('active', { includeAssets: false, reason: 'customer-input' })"), 'customer edits must schedule metadata-only persistence');
assert(renderer.includes('input?.addEventListener("change", flushCustomerMetadataPersistence)'), 'customer field change must flush pending metadata');
assert(renderer.includes('input?.addEventListener("blur", flushCustomerMetadataPersistence)'), 'customer field blur must flush pending metadata');
assert(renderer.includes("const { includeAssets = true, reason = 'workflow', coalesced = false }"), 'history persistence must support metadata-only writes');
assert(renderer.includes('if (includeAssets) state.jobSession.assets = await persistJobAssets()'), 'metadata-only persistence must not rewrite Photo Vault assets');
assert(renderer.includes("logEvent('INFO', 'PERSISTENCE', 'Coalesced customer/job metadata persisted'"), 'coalesced commits must be observable in Diagnostic Monitor');
assert(renderer.includes('state.assetPersistence.sourceToken !== sourceToken || !previous.source'), 'source Photo Vault write must be skipped when the source is unchanged and already persisted');
assert(renderer.includes('state.assetPersistence.processedToken !== processedToken || !previous.processed'), 'processed Photo Vault write must be skipped when the processed image is unchanged and already persisted');
assert(renderer.includes('state.jobSession.assets = r.assets && typeof r.assets === \'object\''), 'Reprint hydration must restore persisted asset flags');
assert(renderer.includes('sourceToken: state.jobSession.assets.source ? state.sourceUrl : null'), 'Reprint hydration must seed source persistence token');
assert(renderer.includes('processedToken: state.jobSession.assets.processed ? state.processedUrl : null'), 'Reprint hydration must seed processed persistence token');

const updateStart = renderer.indexOf('function updateSessionCustomer()');
const updateEnd = renderer.indexOf('// Called after successful decode', updateStart);
assert(updateStart >= 0 && updateEnd > updateStart, 'updateSessionCustomer block must be present');
const updateBlock = renderer.slice(updateStart, updateEnd);
assert(updateBlock.includes('scheduleCustomerMetadataPersistence();'), 'customer input must schedule coalesced persistence');
assert(!updateBlock.includes('persistJobHistory();'), 'customer input must not persist history immediately per keystroke');
assert(!updateBlock.includes('persistJobAssets'), 'customer input must not persist photo assets');

console.log('PASS: v0.12.56 customer/job persistence is debounced, metadata-only, and Photo Vault writes are content-state coalesced');
